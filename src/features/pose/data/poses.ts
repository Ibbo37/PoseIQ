export const categories = ["Mirror selfie", "Faceless", "Half body", "Aesthetic", "Selfie", "Casual", "Streetwear", "Couple", "Wedding", "Gym", "Car", "Bike", "Cafe", "Travel", "Traditional", "Professional", "Night", "Creative"] as const;
export type Category = typeof categories[number];
export interface Pose {
  id: string;
  name: string;
  category: Category;
  originalUrl: string;
  overlayUrl: string;
  source?: string;
  license?: string;
}
// Only add photographs you own or have permission to redistribute and modify.
// Both paths must point to the same photo, original and transparent cutout.
export const builtInPoses: Pose[] = [
{id:"garden",name:"Garden stroll",category:"Couple",originalUrl:"/poses/demo/garden.jpg",overlayUrl:"/poses/demo/garden.jpg",source:"https://www.pexels.com/photo/happy-couple-walking-together-along-park-6271529/",license:"Pexels"},
{id:"street",name:"Street portrait",category:"Streetwear",originalUrl:"/poses/demo/street.jpg",overlayUrl:"/poses/demo/street.jpg",source:"https://www.pexels.com/photo/a-man-in-a-black-outfit-leaning-on-a-wall-10077947/",license:"Pexels"},
{id:"mirror",name:"Mirror moment",category:"Mirror selfie",originalUrl:"/poses/demo/mirror.jpg",overlayUrl:"/poses/demo/mirror.jpg",source:"https://www.pexels.com/photo/man-taking-a-selfie-in-mirror-16137199/",license:"Pexels"},
{id:"couple",name:"Together outdoors",category:"Couple",originalUrl:"/poses/demo/couple.jpg",overlayUrl:"/poses/demo/couple.jpg",source:"https://www.pexels.com/photo/couple-walking-in-garden-27049392/",license:"Pexels"}
];
