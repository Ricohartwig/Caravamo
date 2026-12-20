export function publicListingHttpStatus(status: string | null | undefined) {
  return status === "active" || status === "sold" ? 200 : 404;
}
