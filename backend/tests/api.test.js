import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

let server;
let baseUrl;

async function req(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('Kalaghar API', () => {
  before(async () => {
    await connectDB();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
  });

  it('returns health check', async () => {
    const res = await req('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.ok, true);
  });

  it('handles register, duplicate email, and login', async () => {
    const email = `test_${Date.now()}@kalaghar.app`;
    const reg = await req('/api/auth/register', {
      method: 'POST',
      body: { name: 'Test Buyer', email, password: 'password123', role: 'buyer' },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);

    const dup = await req('/api/auth/register', {
      method: 'POST',
      body: { name: 'Test Buyer', email, password: 'password123', role: 'buyer' },
    });
    assert.equal(dup.status, 409);

    const badLogin = await req('/api/auth/login', {
      method: 'POST',
      body: { email, password: 'wrong' },
    });
    assert.equal(badLogin.status, 401);
    assert.equal(badLogin.data.error, 'Wrong email or password.');
  });

  it('handles product search, seller CRUD, ownership, and order oversell rollback', async () => {
    const buyerLogin = await req('/api/auth/login', {
      method: 'POST',
      body: { email: 'buyer@kalaghar.app', password: 'artisan123' },
    });
    const meeraLogin = await req('/api/auth/login', {
      method: 'POST',
      body: { email: 'meera@kalaghar.app', password: 'artisan123' },
    });
    const arjunLogin = await req('/api/auth/login', {
      method: 'POST',
      body: { email: 'arjun@kalaghar.app', password: 'artisan123' },
    });

    let buyerToken = buyerLogin.data.token;
    if (buyerLogin.data.user.role !== 'buyer') {
      const switched = await req('/api/auth/role', {
        method: 'POST',
        token: buyerToken,
        body: { role: 'buyer' },
      });
      buyerToken = switched.data.token;
    }

    let meeraToken = meeraLogin.data.token;
    if (meeraLogin.data.user.role !== 'seller') {
      const switched = await req('/api/auth/role', {
        method: 'POST',
        token: meeraToken,
        body: { role: 'seller' },
      });
      meeraToken = switched.data.token;
    }

    let arjunToken = arjunLogin.data.token;
    if (arjunLogin.data.user.role !== 'seller') {
      const switched = await req('/api/auth/role', {
        method: 'POST',
        token: arjunToken,
        body: { role: 'seller' },
      });
      arjunToken = switched.data.token;
    }

    const regexSearch = await req('/api/products?q=.*');
    assert.equal(regexSearch.status, 200);
    assert.equal(regexSearch.data.products.length, 0);

    const mine = await req('/api/products/mine', { token: meeraToken });
    assert.equal(mine.status, 200);
    assert.ok(mine.data.products.length >= 3);

    const created = await req('/api/products', {
      method: 'POST',
      token: meeraToken,
      body: {
        name: 'Bandhani Silk Scarf',
        category: 'Textiles',
        price: 1100,
        stock: 5,
        story: 'Hand-tied resist dots on pure mulberry silk from Bhuj.',
        handmadeConfirmed: true,
      },
    });
    assert.equal(created.status, 201);
    const createdId = created.data.product._id;

    const wrongOwnerPatch = await req(`/api/products/${createdId}`, {
      method: 'PATCH',
      token: arjunToken,
      body: { stock: 99 },
    });
    assert.equal(wrongOwnerPatch.status, 403);

    const badIdGet = await req('/api/products/not-valid-id');
    assert.equal(badIdGet.status, 404);

    const products = (await req('/api/products')).data.products;
    const abundantItem = products.find((p) => p.stock >= 5);
    const lowStockItem = products.find((p) => p.stock > 0 && p.stock <= 4 && p._id !== abundantItem._id);

    const stockBefore = abundantItem.stock;
    const oversell = await req('/api/orders', {
      method: 'POST',
      token: buyerToken,
      body: {
        items: [
          { productId: abundantItem._id, qty: 2 },
          { productId: lowStockItem._id, qty: 99 },
        ],
        address: {
          name: 'Aarav Sharma',
          phone: '9876543210',
          line: '42 MG Road, Indiranagar, Bengaluru',
          pin: '560038',
        },
        payment: 'UPI',
      },
    });
    assert.equal(oversell.status, 409);
    assert.ok(oversell.data.error.includes('sold out or too little stock'));

    const afterRollback = (await req(`/api/products/${abundantItem._id}`)).data.product.stock;
    assert.equal(afterRollback, stockBefore);

    const del = await req(`/api/products/${createdId}`, {
      method: 'DELETE',
      token: meeraToken,
    });
    assert.equal(del.status, 200);
  });

  it('allows authenticated users to upload an image, serves /uploads, and updates profile', async () => {
    const sellerLogin = await req('/api/auth/login', {
      method: 'POST',
      body: { email: 'meera@kalaghar.app', password: 'artisan123' },
    });
    const buyerLogin = await req('/api/auth/login', {
      method: 'POST',
      body: { email: 'buyer@kalaghar.app', password: 'artisan123' },
    });

    // Tiny valid 1x1 PNG
    const pngBytes = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64'
    );

    const formUnauth = new FormData();
    formUnauth.append('image', new Blob([pngBytes], { type: 'image/png' }), 'test.png');
    const unauthUpload = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      body: formUnauth,
    });
    assert.equal(unauthUpload.status, 401);

    const formBuyer = new FormData();
    formBuyer.append('image', new Blob([pngBytes], { type: 'image/png' }), 'avatar.png');
    const buyerUpload = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerLogin.data.token}` },
      body: formBuyer,
    });
    assert.equal(buyerUpload.status, 201);
    const buyerUploadJson = await buyerUpload.json();
    assert.match(buyerUploadJson.path, /^\/uploads\/.+\.png$/);

    const fetchedImg = await fetch(`${baseUrl}${buyerUploadJson.path}`);
    assert.equal(fetchedImg.status, 200);

    const badPhone = await req('/api/auth/profile', {
      method: 'PATCH',
      token: buyerLogin.data.token,
      body: { name: 'Aarav Updated', phone: '12345' },
    });
    assert.equal(badPhone.status, 400);

    const profRes = await req('/api/auth/profile', {
      method: 'PATCH',
      token: buyerLogin.data.token,
      body: {
        name: 'Aarav Updated',
        phone: '9876543210',
        avatar: buyerUploadJson.path,
      },
    });
    assert.equal(profRes.status, 200);
    assert.equal(profRes.data.user.name, 'Aarav Updated');
    assert.equal(profRes.data.user.phone, '9876543210');
    assert.equal(profRes.data.user.avatar, buyerUploadJson.path);

    // Restore original buyer name
    await req('/api/auth/profile', {
      method: 'PATCH',
      token: profRes.data.token,
      body: { name: 'Aarav Sharma', phone: '', avatar: '' },
    });

    const formSeller = new FormData();
    formSeller.append('image', new Blob([pngBytes], { type: 'image/png' }), 'craft.png');
    const sellerUpload = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${sellerLogin.data.token}` },
      body: formSeller,
    });
    assert.equal(sellerUpload.status, 201);
    const sellerUploadJson = await sellerUpload.json();

    for (const p of [buyerUploadJson.path, sellerUploadJson.path]) {
      const diskPath = path.resolve('uploads', path.basename(p));
      if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);
    }
  });
});
