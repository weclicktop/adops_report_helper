// Background script for Manifest V3
console.log('AdOps Report Helper background script loaded');

// 监听来自content script的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'triggerReportDownload') {
    console.log('收到触发报告下载的请求');
    
    // 查找页面上的下载按钮并点击
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        function: triggerDownload
      });
    });
    
    sendResponse({success: true});
  }
});

