import { onScopeDispose, ref } from "vue";

const serviceUrl = "https://eaoemail.appspot.com/";

export function useContactSubmission(sendRequest = fetch) {
  const status = ref("");
  let pendingRequest;

  function cancelRequest() {
    if (!pendingRequest) return;
    const { controller, timer } = pendingRequest;
    pendingRequest = undefined;
    clearTimeout(timer);
    controller.abort();
  }

  onScopeDispose(cancelRequest);

  async function send(email, message) {
    if (pendingRequest) return false;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      cancelRequest();
      status.value = "unconfirmed";
    }, 15000);
    const submission = { controller, timer };
    pendingRequest = submission;
    status.value = "sending";

    const url = new URL(serviceUrl);
    url.search = new URLSearchParams({ FromEmail: email, Message: message });
    try {
      const response = await sendRequest(url, { cache: "no-store", signal: controller.signal });
      if (pendingRequest !== submission) return false;
      status.value = response.ok ? "success" : "error";
      return response.ok;
    } catch {
      if (pendingRequest === submission) status.value = "error";
      return false;
    } finally {
      clearTimeout(timer);
      if (pendingRequest === submission) pendingRequest = undefined;
    }
  }

  return { status, send };
}
