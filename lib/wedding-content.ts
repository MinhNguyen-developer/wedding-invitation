import { createGalleryMediaItems } from "./gallery-media-schema";

export const MAX_ATTENDEE_COUNT = Number.parseInt(
  process.env.MAX_ATTENDEE_COUNT ?? "10",
  10,
);

export const GALLERY_STORAGE_PUBLIC_BASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_STORAGE_PUBLIC_BASE_URL;

const weddingWeekday = "Thứ 7";
const weddingCalendarDate = "ngày 23 tháng 01 năm 2027";

export const weddingContent = {
  coupleNames: "Quốc Minh & Nhật Hà",
  brideName: "Hà",
  groomName: "Minh",
  families: [
    {
      label: "Nhà trai",
      parents: ["Ông Nguyễn Quốc Việt", "Bà Nguyễn Thu Chinh"],
    },
    { label: "Nhà gái", parents: ["Ông Nguyễn Minh Quang", "Bà Lê Thu Hằng"] },
  ],
  invitationMessage:
    "Ngày trọng đại của chúng con sẽ trở nên trọn vẹn và ý nghĩa hơn bao giờ hết khi có sự hiện diện, lời chúc phúc của ông bà, họ hàng, cô chú, anh chị, cùng những người bạn thương quý.\nGia đình cùng chúng con trân trọng kính mời và rất mong được đón tiếp ông bà, họ hàng, cô chú, anh chị, cùng những người bạn thương quý đến chung vui, lưu giữ những khoảnh khắc đáng nhớ trong ngày đặc biệt này.",
  weddingDate: `${weddingWeekday}, ${weddingCalendarDate}`,
  weddingWeekday,
  weddingCalendarDate,
  weddingTime: "10:30",
  countdownTarget: "2027-01-23T10:30:00+07:00",
  schedule: [
    { time: "10:30", activity: "Chụp ảnh photobooth" },
    { time: "10:45", activity: "Check-in cùng Minh & Hà" },
    { time: "11:15", activity: "Nghi lễ kết đôi" },
    { time: "11:30", activity: "Bắt đầu tiệc cưới" },
  ] as const,
  venueName: "Promes Center",
  venueHall: "Sảnh Marigold tầng 1",
  venueAddress: "122 - 124, Đ. Xuân Thủy, Cầu Giấy, Hà Nội",
  venueMapUrl: "https://maps.app.goo.gl/Q2ScSkPnfkteamCv6",
  attendeeLimit: Number.isFinite(MAX_ATTENDEE_COUNT) ? MAX_ATTENDEE_COUNT : 10,
  gallery: createGalleryMediaItems(
    [
      {
        storageObjectPath: "photo-01.jpg",
        localFallbackPath: "/images/pre-wedding/album-1.jpg",
        demoAltText: "Ảnh demo: cặp đôi trong lễ cưới ngoài trời",
        altText: "Minh và Hà trong khoảnh khắc tiền cưới dưới nắng chiều",
        caption: "Ngày nắng dịu",
        displayOrder: 1,
      },
      {
        storageObjectPath: "photo-02.jpg",
        localFallbackPath: "/images/pre-wedding/album-2.JPG",
        demoAltText: "Ảnh demo: cặp đôi và bó hoa cưới dưới nắng chiều",
        altText: "Minh và Hà trong khoảnh khắc tiền cưới bên hoa trắng",
        caption: "Một lời hẹn",
        displayOrder: 2,
      },
      {
        storageObjectPath: "photo-03.jpg",
        localFallbackPath: "/images/pre-wedding/album-3.JPG",
        demoAltText: "Ảnh demo: lối đi và vòm hoa trong khu vườn lễ cưới",
        altText: "Minh và Hà trong khoảnh khắc tiền cưới trong khu vườn",
        caption: "Cùng về một nhà",
        displayOrder: 3,
      },
      {
        storageObjectPath: "photo-04.jpg",
        localFallbackPath: "/images/pre-wedding/album-4.JPG",
        demoAltText: "Ảnh demo: cặp nhẫn vàng trên nền vải trắng",
        altText: "Ảnh cưới của Minh và Hà: chạm vào hạnh phúc",
        caption: "Chạm vào hạnh phúc",
        displayOrder: 4,
      },
      {
        storageObjectPath: "photo-05.jpg",
        localFallbackPath: "/images/pre-wedding/album-5.JPG",
        demoAltText: "Ảnh demo: cặp đôi trong lễ cưới với cánh hoa bay",
        altText: "Ảnh cưới của Minh và Hà: bên nhau qua những mùa",
        caption: "Bên nhau qua những mùa",
        displayOrder: 5,
      },
      {
        storageObjectPath: "photo-06.jpg",
        localFallbackPath: "/images/pre-wedding/album-6.JPG",
        demoAltText: "Ảnh demo: cặp đôi trên bãi biển dưới tấm voan",
        altText: "Ảnh cưới của Minh và Hà: dành cho nhau",
        caption: "Dành cho nhau",
        displayOrder: 6,
      },
      {
        storageObjectPath: "photo-07.jpg",
        localFallbackPath: "/images/pre-wedding/album-7.JPG",
        demoAltText: "Ảnh demo: đôi bàn tay đeo nhẫn cùng bó hoa cưới",
        altText: "Ảnh cưới của Minh và Hà: tình yêu ở lại",
        caption: "Tình yêu ở lại",
        displayOrder: 7,
      },
      {
        storageObjectPath: "photo-08.jpg",
        localFallbackPath: "/images/pre-wedding/album-8.JPG",
        demoAltText: "Ảnh demo: cặp đôi bên hồ trong ánh nắng",
        altText: "Ảnh cưới của Minh và Hà: ngày mình chung đôi",
        caption: "Ngày mình chung đôi",
        displayOrder: 8,
      },
      {
        storageObjectPath: "photo-09.jpg",
        localFallbackPath: "/images/pre-wedding/album-9.JPG",
        demoAltText: "Ảnh demo: hoa và những chiếc ly trên bàn tiệc",
        altText: "Ảnh cưới của Minh và Hà: mãi là chúng mình",
        caption: "Mãi là chúng mình",
        displayOrder: 9,
      },
      {
        storageObjectPath: "photo-10.jpg",
        localFallbackPath: "/images/pre-wedding/album-10.jpg",
        demoAltText: "Ảnh demo: không gian bàn tiệc với hoa và ánh sáng",
        altText: "Ảnh cưới của Minh và Hà: một đời thương nhau",
        caption: "Một đời thương nhau",
        displayOrder: 10,
      },
    ],
    GALLERY_STORAGE_PUBLIC_BASE_URL,
  ),
  mainPageImages: createGalleryMediaItems([
    {
      localFallbackPath: "/images/pre-wedding/anh-bia.JPG",
      storageObjectPath: "photo-01.jpg",
      demoAltText: "Ảnh demo: cặp đôi trong lễ cưới ngoài trời",
      altText: "Minh và Hà trong khoảnh khắc tiền cưới dưới nắng chiều",
      caption: "Ngày nắng dịu",
      displayOrder: 1,
    },
    {
      storageObjectPath: "photo-01.jpg",
      localFallbackPath: "/images/pre-wedding/anh-cong.JPG",
      demoAltText: "Ảnh demo: cặp đôi trong lễ cưới ngoài trời",
      altText: "Minh và Hà trong khoảnh khắc tiền cưới dưới nắng chiều",
      caption: "Ngày nắng dịu",
      displayOrder: 1,
    },
  ]),
} as const;
