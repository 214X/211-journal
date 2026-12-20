import type { Album } from "../types";
import p1 from "@/assets/gallery/akvaryum/p1.webp";
import p2 from "@/assets/gallery/akvaryum/p2.webp";
import p3 from "@/assets/gallery/akvaryum/p3.webp";
import p4 from "@/assets/gallery/akvaryum/p4.webp";
import p5 from "@/assets/gallery/akvaryum/p5.webp";

const album: Album = {
    slug: "akvaryum",
    title: { tr: "Akvaryum", en: "Aquarium" },
    description: {
        tr: "İstanbul Akvaryum ziyaretinden kareler.",
        en: "Frames from a visit to Istanbul Aquarium.",
    },
    addedAt: "2026-12-20",
    photos: [
        {
            src: p1,
            caption: { tr: "Mercanların arasında palyaço balıkları.", en: "Clownfish among the corals." },
            alt: { tr: "Mercanların etrafında yüzen palyaço balıkları ve bir balon balığı", en: "Clownfish and a pufferfish swimming around corals" },
            camera: "iPhone 14 Pro",
            takenAt: "2026-12-17",
            addedAt: "2026-12-20",
        },
        {
            src: p2,
            caption: { tr: "Kameraya ağzı açık bakan bir balık.", en: "A fish staring at the camera, mouth open." },
            alt: { tr: "Ağzı açık, kameraya yakından bakan pembe bir balık", en: "A pink fish with its mouth open, close to the camera" },
            camera: "iPhone 14 Pro",
            takenAt: "2026-12-17",
            addedAt: "2026-12-20",
        },
        {
            src: p3,
            caption: { tr: "Mavinin içinde vatozlar.", en: "Rays in the blue." },
            alt: { tr: "Mavi suda yüzen vatozlar, köpekbalıkları ve balık sürüsü", en: "Rays, sharks and a school of fish swimming in blue water" },
            camera: "iPhone 14 Pro",
            takenAt: "2026-12-17",
            addedAt: "2026-12-20",
        },
        {
            src: p4,
            caption: { tr: "Aşağıdan bakan bir sürü.", en: "A school looking down." },
            alt: { tr: "Yukarıdan ışık vuran suda kameraya doğru yüzen iri balıklar", en: "Large fish swimming toward the camera under light from the surface" },
            camera: "iPhone 14 Pro",
            takenAt: "2026-12-17",
            addedAt: "2026-12-20",
        },
        {
            src: p5,
            caption: { tr: "Beraber uyuyan bir balık sürüsü.", en: "A school of fish sleeping together." },
            alt: { tr: "Kayaların önünde çizgili balıklar, camın dibinde üst üste yatan köpekbalıkları", en: "Striped fish in front of rocks, sharks lying in a pile at the bottom of the glass" },
            camera: "iPhone 14 Pro",
            takenAt: "2026-12-17",
            addedAt: "2026-12-20",
        },
    ],
};

export default album;
