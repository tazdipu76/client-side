
export async function uploadImageToImgBB(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey) {
    throw new Error("ImgBB API key not found. Please configure NEXT_PUBLIC_IMGBB_API_KEY.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  // ImgBB supports images up to 32 MB.
  if (file.size > 32 * 1024 * 1024) {
    throw new Error("Image size must be less than 32 MB.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body: formData,
    },
  );

  const data = await response.json();

  if (!response.ok || !data?.success || !data?.data?.display_url) {
    throw new Error(data?.error?.message || "Image upload failed.");
  }

  return data.data.display_url as string;
}
