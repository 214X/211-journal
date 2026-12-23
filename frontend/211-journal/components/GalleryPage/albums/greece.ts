import type { Album } from "../types";
import p1 from "@/assets/gallery/yunanistan/p1.webp";
import p2 from "@/assets/gallery/yunanistan/p2.webp";
import p3 from "@/assets/gallery/yunanistan/p3.webp";
import p4 from "@/assets/gallery/yunanistan/p4.webp";
import p5 from "@/assets/gallery/yunanistan/p5.webp";
import p6 from "@/assets/gallery/yunanistan/p6.webp";
import p7 from "@/assets/gallery/yunanistan/p7.webp";
import p8 from "@/assets/gallery/yunanistan/p8.webp";
import p9 from "@/assets/gallery/yunanistan/p9.webp";
import p10 from "@/assets/gallery/yunanistan/p10.webp";
import p11 from "@/assets/gallery/yunanistan/p11.webp";

const album: Album = {
    slug: "yunanistan",
    title: { tr: "Ufak Yunanistan Gezisi", en: "A Short Trip to Greece" },
    description: {
        tr: "Selanik ve Kavala'dan kareler.",
        en: "Frames from Thessaloniki and Kavala.",
    },
    addedAt: "2026-12-23",
    photos: [
        {
            src: p1,
            caption: { tr: "Karşı kıyıdan, bulutların altında.", en: "From across the water, under the clouds." },
            alt: { tr: "Bulutlu havada denize uzanan, renkli evlerle kaplı bir tepe", en: "A hill covered in colorful houses reaching into the sea under a cloudy sky" },
            takenAt: "2026-03-22",
            addedAt: "2026-12-23",
        },
        {
            src: p2,
            caption: { tr: "Balkonların arasında uzayıp giden bir cadde.", en: "A long street between the balconies." },
            alt: { tr: "İki yanında balkonlu apartmanlar ve park etmiş arabalar olan uzun bir cadde", en: "A long street lined with balconied apartment buildings and parked cars" },
            takenAt: "2026-03-21",
            addedAt: "2026-12-23",
        },
        {
            src: p3,
            caption: { tr: "Köşe başında kırmızı kubbeler.", en: "Red domes on the corner." },
            alt: { tr: "Kavşağın köşesinde kırmızı kubbeli, açık pembe bir kilise", en: "A pale pink church with red domes at the corner of an intersection" },
            takenAt: "2026-03-21",
            addedAt: "2026-12-23",
        },
        {
            src: p4,
            caption: { tr: "Büyük İskender denize karşı.", en: "Alexander the Great by the sea." },
            alt: { tr: "Fıskiyeli geniş bir meydanın ucunda, denizin önünde atlı bir heykel", en: "An equestrian statue by the sea at the end of a wide square with fountains" },
            takenAt: "2026-03-21",
            addedAt: "2026-12-23",
        },
        {
            src: p5,
            caption: { tr: "Meydanda kısa bir mola.", en: "A short break in the square." },
            alt: { tr: "Meydanda yerde oturup yana bakan biri, arkasında atlı heykel ve fıskiyeler", en: "A person sitting on the ground in the square, looking away, with the statue and fountains behind" },
            takenAt: "2026-03-21",
            addedAt: "2026-12-23",
        },
        {
            src: p6,
            caption: { tr: "Grafitilerle kaplı bir kaykay parkı.", en: "A skatepark covered in graffiti." },
            alt: { tr: "Duvarları ve rampaları grafitili boş bir kaykay parkı, arkada apartmanlar", en: "An empty skatepark with graffiti on its walls and ramps, apartment buildings behind" },
            takenAt: "2026-03-22",
            addedAt: "2026-12-23",
        },
        {
            src: p7,
            caption: { tr: "Yol kenarında bir mandalina ağacı.", en: "A mandarin tree by the road." },
            alt: { tr: "Kaldırımda turuncu meyveli bir ağaç, yolun karşısında sarı bir bina", en: "A tree with orange fruit on the sidewalk, a yellow building across the road" },
            takenAt: "2026-03-22",
            addedAt: "2026-12-23",
        },
        {
            src: p8,
            caption: { tr: "Hâlâ ayakta bir telefon kulübesi.", en: "A phone booth, still standing." },
            alt: { tr: "Arnavut kaldırımlı bir sokağın kenarında sarı bir telefon kulübesi", en: "A yellow phone booth beside a cobblestone street" },
            takenAt: "2026-03-22",
            addedAt: "2026-12-23",
        },
        {
            src: p9,
            caption: { tr: "Ağaçların çerçevelediği bir kilise.", en: "A church framed by trees." },
            alt: { tr: "İki ağacın arasından görünen, gri kubbeli ve saat kuleli bir kilise", en: "A church with a gray dome and a clock tower, seen between two trees" },
            takenAt: "2026-03-22",
            addedAt: "2026-12-23",
        },
        {
            src: p10,
            caption: { tr: "Duvarın sahibi.", en: "The owner of the wall." },
            alt: { tr: "Ağaçların altında, taş duvarın üzerinde oturan turuncu beyaz bir kedi", en: "An orange and white cat sitting on a stone wall under the trees" },
            takenAt: "2026-03-22",
            addedAt: "2026-12-23",
        },
        {
            src: p11,
            caption: { tr: "Biraz daha yakından.", en: "A little closer." },
            alt: { tr: "Taş duvarda oturup doğrudan kameraya bakan turuncu beyaz kedi", en: "The orange and white cat on the stone wall, looking straight at the camera" },
            takenAt: "2026-03-22",
            addedAt: "2026-12-23",
        },
    ],
};

export default album;
