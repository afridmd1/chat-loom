import cloudinary from "cloudinary";

import extractPublicId from "./extractPublicId.js";

const destroyProfilePic = async (profilePictureUrl: string) => {
  try {
    const result = extractPublicId(profilePictureUrl);

    if (!result) {
      throw new Error("Invalid profile picture URL");
    }
    const { publicId, extension } = result;

    let resourceType: "image" | "raw";
    if (["jpg", "jpeg", "png"].includes(extension)) {
      resourceType = "image";
    } else if (extension === "svg") {
      resourceType = "raw";
    } else {
      throw new Error("Unsupported media type");
    }

    const deleteResult = await cloudinary.v2.api.delete_resources([publicId], {
      type: "upload",
      resource_type: resourceType,
    });

    if (Object.values(deleteResult.deleted).includes("not_found")) {
      const error = new Error(
        "Failed to delete previous profile picture",
      ) as any;
      error.statusCode = 400;
      throw error;
    }

    return result;
  } catch (err) {
    return { err };
  }
};

export default destroyProfilePic;
