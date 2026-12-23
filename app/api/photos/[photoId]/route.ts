import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getPhoto } from "@/lib/dal/photos/getPhoto.dal";

type Context = { params: Promise<{ photoId: string }> };

export const GET = async (_request: Request, { params }: Context) => {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });

  const photo = await getPhoto(user.id, (await params).photoId);
  if (!photo) return new Response(null, { status: 404 });
  return new Response(photo.data, {
    headers: {
      "Content-Type": photo.format,
      "Cache-Control": "private, max-age=300",
      "Content-Disposition": "inline",
    },
  });
};
