export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        status: "ok",
        service: "apk-download-host-cloudflare-build-test",
        message: "Cloudflare Worker is deployed. The public APK download is served by the Vercel project."
      }, {
        headers: {
          "Cache-Control": "no-store"
        }
      });
    }

    return new Response(
      "APK Download Host diagnostic Worker.\n" +
      "Cloudflare is used for build-status/log testing.\n" +
      "The APK download page and APK file are served by the Vercel deployment.\n" +
      "Health endpoint: /health\n",
      {
        status: 200,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store"
        }
      }
    );
  }
};
