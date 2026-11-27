import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// console.log("CLOUDINARY_CLOUD_NAME:", process.env.CLOUDINARY_CLOUD_NAME);
// console.log("CLOUDINARY_API_KEY:", process.env.CLOUDINARY_API_KEY);
// console.log("CLOUDINARY_API_SECRET:", process.env.CLOUDINARY_API_SECRET);

const createStorage = (folder) =>
  new CloudinaryStorage({
    cloudinary,
    params: {
      folder,
      allowed_formats: ["jpg", "jpeg", "png"],
      transformation: [{ width: 800, height: 800, crop: "limit" }],
    },
  });

// For video uploads in past events
// const createVideoStorage = (folder) =>
//   new CloudinaryStorage({
//     cloudinary,
//     params: {
//       folder,
//       resource_type: "video", // 👈 IMPORTANT for video files
//       allowed_formats: ["mp4", "mov", "avi", "webm"],
//     },
//   });

// Officer uploads
export const uploadOfficerBot = multer({
  storage: createStorage("ssc_officers/bot"),
});
export const uploadOfficerPrincipal = multer({
  storage: createStorage("ssc_officers/principal"),
});

// Events
export const uploadUpcomingEvent = multer({
  storage: createStorage("ssc_events/upcoming"),
});
export const uploadPastEvent = multer({
  storage: createStorage("ssc_events/past"),
});

// Quotes
export const uploadNewQuote = multer({
  storage: createStorage("ssc_quotes/new"),
});
export const uploadPastQuote = multer({
  storage: createStorage("ssc_quotes/past"),
});

// export const uploadPastEventVideo = multer({
//   storage: createVideoStorage("ssc_events/past/videos"),
// });

// Dynamic Cloudinary storage for officer updates
const officerUpdateStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const type = req.headers["x-officer-type"];

    const folder =
      type === "principal"
        ? "ssc_officers/principal"
        : "ssc_officers/bot";

    return {
      folder,
      allowed_formats: ["jpg", "jpeg", "png"],
      transformation: [
        { width: 800, height: 800, crop: "limit" },
      ],
    };
  },
});

export const uploadOfficerUpdate = multer({
  storage: officerUpdateStorage,
});
