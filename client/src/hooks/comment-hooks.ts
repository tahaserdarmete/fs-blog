import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import commentService from "../services/comment-service";
import {toast} from "react-toastify";

const useGetComments = (blogId: string) => {
  return useQuery({
    enabled: !!blogId, // blogId gelirse query çalışsın
    queryKey: ["comments", blogId],
    queryFn: () => commentService.getAll(blogId),
  });
};

const useCreateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({blogId, content}: {blogId: string; content: string}) =>
      commentService.create(blogId, content),
    onError: () => toast.error("Yorum oluşturulamadı"),

    // istek başarılı olduğu durumda yukarıda tanımlanan useGetComments'i tekrar çalıştırır. Bunu useQueryClient'ın invalidateQueries metodu ile yaparız. Bu sayede sayfayı yenilemeden yorum atılması durumunda yorumlar anında güncellenir.
    onSuccess: () => queryClient.invalidateQueries({queryKey: ["comments"]}),
  });
};

const useDeleteComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({blogId, commentId}: {blogId: string; commentId: string}) =>
      commentService.delete(blogId, commentId),
    onSuccess: () => queryClient.invalidateQueries({queryKey: ["comments"]}),
    onError: () => toast.error("Yorum silinemedi"),
  });
};

export {useGetComments, useCreateComment, useDeleteComment};
