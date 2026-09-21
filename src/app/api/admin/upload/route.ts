import { put } from "@vercel/blob";
import { isAdmin } from "@/lib/auth";

const MAX_BYTES = 5 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

// 어드민 이미지 업로드. SVG는 스크립트를 담을 수 있어 허용하지 않아요.
export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return Response.json({ error: "로그인이 필요해요." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "파일이 없어요." }, { status: 400 });
  }
  const extension = EXTENSIONS[file.type];
  if (!extension) {
    return Response.json({ error: "JPG, PNG, WebP, AVIF, GIF 이미지만 올릴 수 있어요." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "5MB 이하 이미지만 올릴 수 있어요." }, { status: 413 });
  }

  const blob = await put(`uploads/${Date.now()}.${extension}`, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: file.type,
  });
  return Response.json({ url: blob.url });
}
