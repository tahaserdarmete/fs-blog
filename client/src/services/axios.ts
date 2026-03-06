import axios from "axios";
import authService from "./auth-service";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// eğer access tokenin süresinden dolmasından kaynaklı api'dan bir hata gelirse tokeni yenile ve yenilemek için axios interceptors ile api'dan gelen yanıtları dinlemeiz lazım ve eğer gelen cevap TOKEN_EXPIRED ise tokeni yenile ve isteği yeniden at
api.interceptors.response.use(
  (res) => res,

  async (err) => {
    // atılan api isteğini al
    const originRequest = err.config;

    // eğer hatanın sebebi TOKEN_EXPIRED ise
    if (
      originRequest &&
      !originRequest.retry &&
      err.response.data.code === "TOKEN_EXPIRED"
    ) {
      // isteği tekrar atacağımızdan dolayı retry i true yap
      originRequest.retry = true;

      try {
        // refresh tokenı kullanarak yeni bir access tokeni al
        await authService.refreshToken();

        // hata alan isteği tekrar at
        return api.request(originRequest);
      } catch (err: any) {
        // eğer refresh tokenin süresi dolduysa kullanıcıyı sistem dışına at
        await authService.logout();

        window.location.href = "/login";

        // farklı bir hata ise devam ettir
        return Promise.reject(err);
      }
    }
  },
);

export default api;
