/**
 * Detects if the current environment is a mobile device.
 */
export const isMobile = (): boolean => {
  const userAgent = (navigator.userAgent || navigator.vendor || (window as Window & { opera?: any }).opera || "") as string;
  const isAgentMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());
  const isWidthMobile = window.innerWidth <= 1024;
  return isAgentMobile || isWidthMobile;
};

/**
 * Interface for document data required to open the detail popup.
 */
interface AppDocumentSummary {
  docId: number | string;
  statusCode?: string;
}

/**
 * Opens the electronic approval document detail.
 * On mobile, it opens in a new tab.
 * On desktop, it opens in a centered popup window.
 * 
 * @param docData Document summary data (docId, statusCode)
 * @param token Access token for authentication
 */
export const openApprDetail = (docData: AppDocumentSummary, token: string | null) => {
  const isDraft = docData.statusCode === "0";
  const url = `/appr/approval/write?docId=${docData.docId}${isDraft ? "&mode=draft" : ""}#access_token=${token}`;
  
  if (isMobile()) {
    // Open in a new tab on mobile devices
    window.open(url, "_blank");
  } else {
    // Open in a popup window on desktop
    const popupWidth = 1680;
    const popupHeight = 900;
    const left = (window.screen.width - popupWidth) / 2;
    const top = (window.screen.height - popupHeight) / 2;
    
    window.open(
      url,
      "ApprovalDetailPopup",
      `width=${popupWidth},height=${popupHeight},left=${left},top=${top},resizable=yes,scrollbars=yes`
    );
  }
};
