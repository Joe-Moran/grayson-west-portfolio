import image1Original from '../assets/content/backgrounds/24.jpg';
import image1Optimized from '../assets/listing-cards/image-1.webp';
import image2Original from '../assets/content/visual/omni-ads/ad-card.png';
import image2Optimized from '../assets/listing-cards/image-2.webp';
import image3Original from '../assets/content/backgrounds/6.jpg';
import image3Optimized from '../assets/listing-cards/image-3.webp';
import image4Original from '../assets/content/visual/album-covers/album-card.png';
import image4Optimized from '../assets/listing-cards/image-4.webp';
import image5Original from '../assets/content/backgrounds/28.jpg';
import image5Optimized from '../assets/listing-cards/image-5.webp';
import image6Original from '../assets/content/visual/omni-general/letterhead-card.png';
import image6Optimized from '../assets/listing-cards/image-6.webp';
import image7Original from '../assets/content/backgrounds/5.jpg';
import image7Optimized from '../assets/listing-cards/image-7.webp';
import image8Original from '../assets/content/visual/discoastal/logo-graphics-card.png';
import image8Optimized from '../assets/listing-cards/image-8.webp';
import image9Original from '../assets/content/visual/omni-boxes/box-card.png';
import image9Optimized from '../assets/listing-cards/image-9.webp';
import image10Original from '../assets/content/visual/discoastal/poster-card.png';
import image10Optimized from '../assets/listing-cards/image-10.webp';
import image11Original from '../assets/content/backgrounds/10.jpg';
import image11Optimized from '../assets/listing-cards/image-11.webp';
import image12Original from '../assets/content/visual/omni-tshirts/3-shirts.png';
import image12Optimized from '../assets/listing-cards/image-12.webp';
import image13Original from '../assets/content/backgrounds/14.jpg';
import image13Optimized from '../assets/listing-cards/image-13.webp';
import image14Original from '../assets/content/visual/omni-videos/video-card.png';
import image14Optimized from '../assets/listing-cards/image-14.webp';
import image15Original from '../assets/content/photos/abstract/abstract-6.png';
import image15Optimized from '../assets/listing-cards/image-15.webp';
import image16Original from '../assets/content/backgrounds/17.jpg';
import image16Optimized from '../assets/listing-cards/image-16.webp';
import image17Original from '../assets/content/photos/hong-kong/hk4.png';
import image17Optimized from '../assets/listing-cards/image-17.webp';
import image18Original from '../assets/content/backgrounds/12.jpg';
import image18Optimized from '../assets/listing-cards/image-18.webp';
import image19Original from '../assets/content/photos/street/street-4.png';
import image19Optimized from '../assets/listing-cards/image-19.webp';
import image20Original from '../assets/content/visual/album-covers/album-1.png';
import image20Optimized from '../assets/listing-cards/image-20.webp';
import image21Original from '../assets/content/visual/album-covers/album-2.png';
import image21Optimized from '../assets/listing-cards/image-21.webp';
import image22Original from '../assets/content/backgrounds/21.jpg';
import image22Optimized from '../assets/listing-cards/image-22.webp';
import image23Original from '../assets/content/sound/podcast-card.png';
import image23Optimized from '../assets/listing-cards/image-23.webp';
import image24Original from '../assets/content/backgrounds/8.jpg';
import image24Optimized from '../assets/listing-cards/image-24.webp';

const optimizedImages = new Map([
  [image1Original.src, image1Optimized.src],
  [image2Original.src, image2Optimized.src],
  [image3Original.src, image3Optimized.src],
  [image4Original.src, image4Optimized.src],
  [image5Original.src, image5Optimized.src],
  [image6Original.src, image6Optimized.src],
  [image7Original.src, image7Optimized.src],
  [image8Original.src, image8Optimized.src],
  [image9Original.src, image9Optimized.src],
  [image10Original.src, image10Optimized.src],
  [image11Original.src, image11Optimized.src],
  [image12Original.src, image12Optimized.src],
  [image13Original.src, image13Optimized.src],
  [image14Original.src, image14Optimized.src],
  [image15Original.src, image15Optimized.src],
  [image16Original.src, image16Optimized.src],
  [image17Original.src, image17Optimized.src],
  [image18Original.src, image18Optimized.src],
  [image19Original.src, image19Optimized.src],
  [image20Original.src, image20Optimized.src],
  [image21Original.src, image21Optimized.src],
  [image22Original.src, image22Optimized.src],
  [image23Original.src, image23Optimized.src],
  [image24Original.src, image24Optimized.src],
]);

export function listingCardImage(source: string | undefined) {
  return source ? optimizedImages.get(source) ?? source : undefined;
}
