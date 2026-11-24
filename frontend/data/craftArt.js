import { ART_META } from '../constants/theme';

export const CRAFT_IMAGES = {
  authHero: require('../assets/images/auth-hero.jpg'),
  Textiles: require('../assets/images/craft-textiles.jpg'),
  'Home Decor': require('../assets/images/craft-homedecor.jpg'),
};

export function getCraftArt(category) {
  return {
    image: CRAFT_IMAGES[category] || null,
    meta: ART_META[category] || { emoji: '✨', bg: '#EFE6DA' },
  };
}
