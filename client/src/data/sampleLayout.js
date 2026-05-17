/**
 * src/data/sampleLayout.js
 * A realistic ad-design layout used as the default starting point.
 * It mimics a 1:1 (1080×1080) social-media creative with:
 *   • background image
 *   • product image
 *   • headline text
 *   • sub-headline text
 *   • offer badge
 *   • CTA button shape + text
 */

const sampleLayout = {
  artboard: {
    width: 1080,
    height: 1080,
  },

  // Order matters for rendering (bottom → top)
  rootNodes: ['background', 'product', 'headline', 'subheadline', 'badge', 'cta_shape', 'cta_text'],

  nodes: {
    background: {
      id: 'background',
      name: 'background',
      type: 'image',
      x: 0,
      y: 0,
      width: 1080,
      height: 1080,
      nx: 0,
      ny: 0,
      nw: 1,
      nh: 1,
      src: null, // placeholder
      alt: 'Background gradient',
      fill: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)',
    },

    product: {
      id: 'product',
      name: 'product_image',
      type: 'image',
      x: 270,
      y: 380,
      width: 540,
      height: 540,
      nx: 0.25,
      ny: 0.352,
      nw: 0.5,
      nh: 0.5,
      src: null,
      alt: 'Product image',
      fill: 'rgba(255,255,255,0.05)',
    },

    headline: {
      id: 'headline',
      name: 'headline',
      type: 'text',
      x: 60,
      y: 200,
      width: 960,
      height: 140,
      nx: 0.056,
      ny: 0.185,
      nw: 0.889,
      nh: 0.13,
      text: 'Summer Sale 2025',
      fontSize: 96,
      fontWeight: 'bold',
      fontFamily: 'Inter',
      color: '#ffffff',
      textAlign: 'center',
    },

    subheadline: {
      id: 'subheadline',
      name: 'subheadline',
      type: 'text',
      x: 100,
      y: 360,
      width: 880,
      height: 80,
      nx: 0.093,
      ny: 0.333,
      nw: 0.815,
      nh: 0.074,
      text: 'Up to 50% off on all premium products',
      fontSize: 42,
      fontWeight: '400',
      fontFamily: 'Inter',
      color: '#94a3b8',
      textAlign: 'center',
    },

    badge: {
      id: 'badge',
      name: 'offer_badge',
      type: 'shape',
      x: 440,
      y: 120,
      width: 200,
      height: 60,
      nx: 0.407,
      ny: 0.111,
      nw: 0.185,
      nh: 0.056,
      fill: '#f59e0b',
      borderRadius: 30,
      label: '🔥 HOT DEAL',
      labelColor: '#1c1917',
      labelFontSize: 22,
      labelFontWeight: 'bold',
    },

    cta_shape: {
      id: 'cta_shape',
      name: 'cta_button',
      type: 'shape',
      x: 340,
      y: 950,
      width: 400,
      height: 80,
      nx: 0.315,
      ny: 0.88,
      nw: 0.37,
      nh: 0.074,
      fill: '#4f46e5',
      borderRadius: 40,
    },

    cta_text: {
      id: 'cta_text',
      name: 'cta_text',
      type: 'text',
      x: 340,
      y: 960,
      width: 400,
      height: 60,
      nx: 0.315,
      ny: 0.889,
      nw: 0.37,
      nh: 0.056,
      text: 'Shop Now →',
      fontSize: 36,
      fontWeight: '600',
      fontFamily: 'Inter',
      color: '#ffffff',
      textAlign: 'center',
    },
  },
};

export default sampleLayout;
