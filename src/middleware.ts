import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware((context, next) => {
  const url = new URL(context.request.url);
  if (url.hostname === "www.composting.me") {
    url.hostname = "composting.me";
    return context.redirect(url.toString(), 301);
  }
  return next();
});
