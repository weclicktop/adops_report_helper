// AdOps Report Helper - Popup Script

// 通用错误处理函数
async function handleError(message, type = 'error') {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // 检查页面类型
    const isSpecialPage = tab.url.startsWith('chrome://') || 
                       tab.url.startsWith('chrome-extension://') || 
                       tab.url.startsWith('moz-extension://') ||
                       tab.url.startsWith('file://') ||
                       tab.url.startsWith('about:') ||
                       tab.url.startsWith('data:');
    
    if (isSpecialPage) {
      console.log('特殊页面，直接使用alert');
      alert(message);
      return;
    }
    
    // 尝试通过content script发送通知
    try {
      const response = await chrome.tabs.sendMessage(tab.id, { 
        action: 'showNotification',
        message: message,
        type: type
      });
      console.log('通知发送成功:', response);
    } catch (error) {
      console.error('发送通知失败:', error);
      // 尝试脚本注入
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: showNotificationFallback,
          args: [message, type]
        });
        console.log('通过脚本注入发送通知成功');
      } catch (injectError) {
        console.error('脚本注入也失败:', injectError);
        alert(message);
      }
    }
  } catch (error) {
    console.error('处理错误时出错:', error);
    alert(message);
  }
}

// Fallback通知函数，用于脚本注入
function showNotificationFallback(message, type = 'info') {
  // 移除已存在的通知
  const existingNotification = document.querySelector('.adops-helper-notification');
  if (existingNotification) {
    existingNotification.remove();
  }

  const notification = document.createElement('div');
  notification.className = `adops-helper-notification ${type}`;
  notification.textContent = message;
  
  // 添加样式
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(255, 255, 255, 0.95);
    color: #333;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 2147483647;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    max-width: 400px;
    line-height: 1.5;
    text-align: center;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-left: 4px solid #1890ff;
  `;
  
  // 根据类型设置颜色
  if (type === 'success') {
    notification.style.background = 'rgba(16, 185, 129, 0.95)';
    notification.style.color = 'white';
    notification.style.borderLeftColor = '#10b981';
  } else if (type === 'error') {
    notification.style.background = 'rgba(239, 68, 68, 0.95)';
    notification.style.color = 'white';
    notification.style.borderLeftColor = '#ef4444';
  } else if (type === 'warning') {
    notification.style.background = 'rgba(245, 158, 11, 0.95)';
    notification.style.color = 'white';
    notification.style.borderLeftColor = '#f59e0b';
  } else if (type === 'info') {
    notification.style.background = 'rgba(59, 130, 246, 0.95)';
    notification.style.color = 'white';
    notification.style.borderLeftColor = '#3b82f6';
  }
  
  document.body.appendChild(notification);
  
  // 添加点击关闭功能
  notification.addEventListener('click', () => {
    if (notification.parentNode) {
      notification.remove();
    }
  });
  
  // 3秒后自动移除
  setTimeout(() => {
    if (notification.parentNode) {
      notification.style.animation = 'fadeOut 0.3s ease-out forwards';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 300);
    }
  }, 3000);
}

document.addEventListener('DOMContentLoaded', function() {
    const downloadBtn = document.getElementById('downloadBtn');
    const viewDownloadsBtn = document.getElementById('viewDownloadsBtn');
    
    // 保存设置到本地存储
    function saveSettings(settings) {
        try {
            localStorage.setItem('adopsReportHelper_settings', JSON.stringify(settings));
            console.log('设置已保存:', settings);
        } catch (error) {
            console.error('保存设置失败:', error);
        }
    }
    
    // 从本地存储加载设置
    function loadSettings() {
        try {
            const saved = localStorage.getItem('adopsReportHelper_settings');
            if (saved) {
                const settings = JSON.parse(saved);
                console.log('加载保存的设置:', settings);
                return settings;
            }
        } catch (error) {
            console.error('加载设置失败:', error);
        }
        return null;
    }
    
    // 应用设置到界面
    function applySettings(settings) {
        if (!settings) return;
        
        // 设置归因方式
        if (settings.attribution) {
            const attributionRadio = document.querySelector(`input[name="attribution"][value="${settings.attribution}"]`);
            if (attributionRadio) {
                attributionRadio.checked = true;
            }
        }
        
        // 设置时间单位
        if (settings.timeUnit) {
            const timeUnitRadio = document.querySelector(`input[name="timeUnit"][value="${settings.timeUnit}"]`);
            if (timeUnitRadio) {
                timeUnitRadio.checked = true;
            }
        }
        
        // 设置报告周期
        if (settings.period) {
            const periodSelect = document.getElementById('periodSelect');
            if (periodSelect) {
                periodSelect.value = settings.period;
                
                // 对于相对时间概念，重新计算日期范围
                if (settings.period !== 'custom') {
                    const dates = getDateRange(settings.period);
                    const dateRangeDisplay = document.getElementById('dateRangeDisplay');
                    if (dateRangeDisplay) {
                        dateRangeDisplay.textContent = `${dates.start} 至 ${dates.end}`;
                        console.log(`重新计算${settings.period}的日期范围:`, dates);
                    }
                } else if (settings.startDate && settings.endDate) {
                    // 对于自定义日期，使用保存的具体日期
                    const dateRangeDisplay = document.getElementById('dateRangeDisplay');
                    if (dateRangeDisplay) {
                        // 将YYYYMMDD格式转换为YYYY-MM-DD格式
                        const formatDateForDisplay = (dateStr) => {
                            if (dateStr.length === 8) {
                                return dateStr.substring(0, 4) + '-' + dateStr.substring(4, 6) + '-' + dateStr.substring(6, 8);
                            }
                            return dateStr;
                        };
                        const startDateDisplay = formatDateForDisplay(settings.startDate);
                        const endDateDisplay = formatDateForDisplay(settings.endDate);
                        dateRangeDisplay.textContent = `${startDateDisplay} 至 ${endDateDisplay}`;
                        console.log(`使用保存的自定义日期:`, startDateDisplay, endDateDisplay);
                    }
                }
            }
        }
        
        // 设置报告前缀
        if (settings.reportPrefix !== undefined) {
            const reportPrefixInput = document.getElementById('reportPrefix');
            if (reportPrefixInput) {
                reportPrefixInput.value = settings.reportPrefix;
            }
        }
    }
    
                // 获取用户选择的参数
                function getSelectedSettings() {
                    const attribution = document.querySelector('input[name="attribution"]:checked').value;
                    const timeUnit = document.querySelector('input[name="timeUnit"]:checked').value;
                    const period = document.getElementById('periodSelect').value;
                    
                    // 从日期范围选择器获取日期
                    const dateRangeDisplay = document.getElementById('dateRangeDisplay').textContent;
                    const [startDateStr, endDateStr] = dateRangeDisplay.split(' 至 ');
                    const startDateInput = startDateStr;
                    const endDateInput = endDateStr;
                    
                    // 获取报告前缀，去除前后空格
                    const reportPrefix = document.getElementById('reportPrefix').value.trim();
                    
                    // 将日期格式从 YYYY-MM-DD 转换为 YYYYMMDD 用于API请求
                    const formatDateForAPI = (dateStr) => {
                        return dateStr.replace(/-/g, '');
                    };
                    
                    // 根据归因方式设置conversionTimeJoinRule
                    const conversionTimeJoinRule = attribution === 'CHARGE_TIME' ? 'CHARGE_TIME' : 'CONVERSION_TIME';
                    
                    // 根据时间单位设置searchType
                    const searchType = timeUnit === 'HOUR' ? 1 : 2;
                    
                    const settings = {
                        attribution: attribution,
                        timeUnit: timeUnit,
                        period: period,
                        startDate: formatDateForAPI(startDateInput),
                        endDate: formatDateForAPI(endDateInput),
                        reportPrefix: reportPrefix, // 添加报告前缀
                        // 添加payload参数
                        conversionTimeJoinRule: conversionTimeJoinRule,
                        searchType: searchType
                    };
                    
                    return settings;
                }
                
                // 获取用于保存的设置
                function getSettingsForSave() {
                    const attribution = document.querySelector('input[name="attribution"]:checked').value;
                    const timeUnit = document.querySelector('input[name="timeUnit"]:checked').value;
                    const period = document.getElementById('periodSelect').value;
                    const reportPrefix = document.getElementById('reportPrefix').value.trim();
                    
                    const settings = {
                        attribution: attribution,
                        timeUnit: timeUnit,
                        period: period,
                        reportPrefix: reportPrefix
                    };
                    
                    // 如果是自定义日期，需要保存具体的日期值
                    if (period === 'custom') {
                        const dateRangeDisplay = document.getElementById('dateRangeDisplay').textContent;
                        const [startDateStr, endDateStr] = dateRangeDisplay.split(' 至 ');
                        const formatDateForAPI = (dateStr) => {
                            return dateStr.replace(/-/g, '');
                        };
                        settings.startDate = formatDateForAPI(startDateStr);
                        settings.endDate = formatDateForAPI(endDateStr);
                        console.log('保存自定义日期:', settings.startDate, settings.endDate);
                    }
                    
                    return settings;
                }
    
    // 根据周期获取日期范围
    function getDateRange(period) {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        
        // 用于API请求的格式 (YYYYMMDD)
        const formatDateForAPI = (date) => {
            return date.getFullYear().toString() + 
                   (date.getMonth() + 1).toString().padStart(2, '0') + 
                   date.getDate().toString().padStart(2, '0');
        };
        
        // 用于HTML date input的格式 (YYYY-MM-DD)
        const formatDateForInput = (date) => {
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        
        switch (period) {
            case 'today':
                return { 
                    start: formatDateForInput(today), 
                    end: formatDateForInput(today),
                    startAPI: formatDateForAPI(today),
                    endAPI: formatDateForAPI(today)
                };
            case 'yesterday':
                return { 
                    start: formatDateForInput(yesterday), 
                    end: formatDateForInput(yesterday),
                    startAPI: formatDateForAPI(yesterday),
                    endAPI: formatDateForAPI(yesterday)
                };
            case 'last7days':
                const last7days = new Date(today);
                last7days.setDate(today.getDate() - 6);
                return { 
                    start: formatDateForInput(last7days), 
                    end: formatDateForInput(today),
                    startAPI: formatDateForAPI(last7days),
                    endAPI: formatDateForAPI(today)
                };
            case 'thisMonth':
                const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                return { 
                    start: formatDateForInput(thisMonthStart), 
                    end: formatDateForInput(today),
                    startAPI: formatDateForAPI(thisMonthStart),
                    endAPI: formatDateForAPI(today)
                };
            case 'lastMonth':
                const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
                return { 
                    start: formatDateForInput(lastMonthStart), 
                    end: formatDateForInput(lastMonthEnd),
                    startAPI: formatDateForAPI(lastMonthStart),
                    endAPI: formatDateForAPI(lastMonthEnd)
                };
            default:
                return { 
                    start: formatDateForInput(yesterday), 
                    end: formatDateForInput(yesterday),
                    startAPI: formatDateForAPI(yesterday),
                    endAPI: formatDateForAPI(yesterday)
                };
        }
    }
    
    // 初始化日期输入框（现在使用日期范围选择器）
    function initializeDateInputs() {
        const periodSelect = document.getElementById('periodSelect');
        const dateRangeDisplay = document.getElementById('dateRangeDisplay');
        
        console.log('初始化日期范围选择器');
        
        // 设置默认日期（昨日）
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        const formatDateForInput = (date) => {
            return date.getFullYear() + '-' + 
                   String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                   String(date.getDate()).padStart(2, '0');
        };
        
        // 设置默认日期显示
        dateRangeDisplay.textContent = `${formatDateForInput(yesterday)} 至 ${formatDateForInput(yesterday)}`;
        
        // 监听周期选择变化
        periodSelect.addEventListener('change', function() {
            // 根据选择的周期自动更新日期
            const dates = getDateRange(this.value);
            dateRangeDisplay.textContent = `${dates.start} 至 ${dates.end}`;
        });
    }
    
    // 生成报告按钮点击事件
    downloadBtn.addEventListener('click', async function() {
        // 防止重复点击
        if (downloadBtn.disabled) {
            return;
        }
        
        downloadBtn.disabled = true;
        downloadBtn.textContent = '生成中...';
        
        try {
            // 获取当前活动标签页
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            console.log('当前标签页:', tab.url);
            
            // 检查是否在正确的页面
            const isTargetPage = tab.url.includes('adops.alipay.com/report/agent/') || 
                                tab.url.includes('adops.alipay.com/report/data-overview');
            if (!isTargetPage) {
                console.log('非目标页面，发送警告通知');
                console.log('当前页面URL:', tab.url);
                
                await handleError('请在支付宝数据概览页面使用此功能', 'warning');
                downloadBtn.disabled = false;
                downloadBtn.innerHTML = '<span class="btn-icon">📊</span>生成报告';
                return;
            }
            
            console.log('向内容脚本发送生成报告消息...');
            // 获取用户选择的参数
            const settings = getSelectedSettings();
            console.log('用户选择的参数:', settings);
            
            // 保存设置到本地存储（只有在生成报告时才保存）
            const settingsToSave = getSettingsForSave();
            saveSettings(settingsToSave);
            console.log('设置已保存:', settingsToSave);
            
            // 向内容脚本发送消息
            const response = await chrome.tabs.sendMessage(tab.id, { 
                action: 'downloadReport',
                settings: settings
            });
            console.log('收到响应:', response);
            
            // 处理响应
            if (response && response.success) {
                console.log('报告生成成功！');
                if (response.taskId && response.taskName) {
                    console.log('任务ID:', response.taskId);
                    console.log('任务名称:', response.taskName);
                    console.log('已开始自动检测下载...');
                }
            } else if (response && response.isDuplicateTask) {
                console.log('重复任务:', response.message);
                // 重复任务不需要特殊处理，已经在content.js中显示了通知
            } else {
                console.log('报告生成失败:', response?.message || '未知错误');
            }
            
        } catch (error) {
            console.error('生成报告时出错：', error);
            await handleError('生成失败，请重试', 'error');
        } finally {
            downloadBtn.disabled = false;
            downloadBtn.innerHTML = '<span class="btn-icon">📊</span>生成报告';
        }
    });
    

    // 查看下载中心按钮点击事件
    viewDownloadsBtn.addEventListener('click', async function() {
        try {
            // 打开下载中心页面
            await chrome.tabs.create({ 
                url: 'https://adops.alipay.com/tools/downLoadCenter' 
            });
            window.close();
        } catch (error) {
            console.error('打开下载中心时出错：', error);
            await handleError('打开下载中心失败', 'error');
        }
    });

    
                // 初始化日期输入框
                initializeDateInputs();
                
                // 初始化日期范围选择器
                initializeDateRangePicker();
                
                // 加载保存的设置
                const savedSettings = loadSettings();
                if (savedSettings) {
                    applySettings(savedSettings);
                }
                
    
    // 调试：显示当前页面状态
    async function showPageStatus() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            console.log('当前页面URL:', tab.url);
            const isTargetPage = tab.url.includes('adops.alipay.com/report/agent/') || 
                                tab.url.includes('adops.alipay.com/report/data-overview');
            console.log('是否为目标页面:', isTargetPage);
            
            // 测试content script是否可用
            try {
                const response = await chrome.tabs.sendMessage(tab.id, { 
                    action: 'ping'
                });
                console.log('Content script响应:', response);
            } catch (error) {
                console.log('Content script不可用:', error.message);
            }
        } catch (error) {
            console.error('获取页面状态失败:', error);
        }
    }
    
    // 页面加载时显示状态
    showPageStatus();
    
    // 功能说明折叠功能
    const infoHeader = document.getElementById('infoHeader');
    const infoContent = document.getElementById('infoContent');
    const expandIcon = document.getElementById('expandIcon');
    
    // 检查元素是否存在
    if (!infoHeader || !infoContent || !expandIcon) {
        console.error('功能说明元素未找到:', { infoHeader, infoContent, expandIcon });
        return;
    }
    
    // 初始状态：收缩
    let isExpanded = false;
    
    // 确保初始状态正确
    infoContent.classList.remove('expanded');
    expandIcon.textContent = '▼';
    
    infoHeader.addEventListener('click', function() {
        console.log('点击功能说明，当前状态:', isExpanded);
        
        if (isExpanded) {
            // 折叠
            infoContent.classList.remove('expanded');
            expandIcon.textContent = '▼';
            isExpanded = false;
        } else {
            // 展开
            infoContent.classList.add('expanded');
            expandIcon.textContent = '▲';
            isExpanded = true;
        }
        
        console.log('操作后状态:', isExpanded);
    });
    
    // 初始化日期范围选择器
    function initializeDateRangePicker() {
        const dateRangePicker = document.getElementById('dateRangePicker');
        const dateRangeDisplay = document.getElementById('dateRangeDisplay');
        const datePickerOverlay = document.getElementById('datePickerOverlay');
        const datePickerModal = document.getElementById('datePickerModal');
        const monthTitle1 = document.getElementById('monthTitle1');
        const monthTitle2 = document.getElementById('monthTitle2');
        const datePickerDays1 = document.getElementById('datePickerDays1');
        const datePickerDays2 = document.getElementById('datePickerDays2');
        const prevMonthBtn = document.getElementById('prevMonth');
        const nextMonthBtn = document.getElementById('nextMonth');
        const todayBtn = document.getElementById('todayBtn');
        const cancelBtn = document.getElementById('cancelBtn');
        const confirmBtn = document.getElementById('confirmBtn');
        
        let currentDate = new Date();
        let selectedStartDate = null;
        let selectedEndDate = null;
        let tempStartDate = null;
        let tempEndDate = null;
        
        // 更新日期显示
        function updateDateDisplay() {
            const startDate = selectedStartDate || new Date();
            const endDate = selectedEndDate || new Date();
            const formatDate = (date) => {
                return date.getFullYear() + '-' + 
                       String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                       String(date.getDate()).padStart(2, '0');
            };
            dateRangeDisplay.textContent = `${formatDate(startDate)} 至 ${formatDate(endDate)}`;
        }
        
        // 渲染日历
        function renderCalendar() {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            
            // 渲染第一个月（当前月）
            monthTitle1.textContent = `${year}年${month + 1}月`;
            renderMonthCalendar(datePickerDays1, year, month);
            
            // 渲染第二个月（下个月）
            const nextMonth = month === 11 ? 0 : month + 1;
            const nextYear = month === 11 ? year + 1 : year;
            monthTitle2.textContent = `${nextYear}年${nextMonth + 1}月`;
            renderMonthCalendar(datePickerDays2, nextYear, nextMonth);
        }
        
        // 渲染单个月份的日历
        function renderMonthCalendar(container, year, month) {
            const firstDay = new Date(year, month, 1);
            const startDate = new Date(firstDay);
            
            // 调整星期几的计算，星期一为0，星期日为6
            const firstDayOfWeek = (firstDay.getDay() + 6) % 7; // 将星期日(0)转换为6，其他减1
            startDate.setDate(startDate.getDate() - firstDayOfWeek);
            
            // 固定显示6行，每行7天，共42个日期单元格
            const totalDays = 42;
            
            container.innerHTML = '';
            
            for (let i = 0; i < totalDays; i++) {
                const date = new Date(startDate);
                date.setDate(startDate.getDate() + i);
                
                const dayElement = document.createElement('div');
                dayElement.className = 'date-picker-day';
                dayElement.textContent = date.getDate();
                
                if (date.getMonth() !== month) {
                    dayElement.classList.add('other-month');
                }
                
                // 检查是否为未来日期，如果是则添加禁用样式
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const checkDate = new Date(date);
                checkDate.setHours(0, 0, 0, 0);
                
                if (checkDate > today) {
                    dayElement.classList.add('future-date');
                } else if (checkDate.getTime() === today.getTime()) {
                    // 今天的日期添加特殊样式
                    dayElement.classList.add('today-date');
                }
                
                // 检查是否在选中范围内
                if (tempStartDate && tempEndDate) {
                    // 只比较日期部分，忽略时间
                    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                    const startDateOnly = new Date(tempStartDate.getFullYear(), tempStartDate.getMonth(), tempStartDate.getDate());
                    const endDateOnly = new Date(tempEndDate.getFullYear(), tempEndDate.getMonth(), tempEndDate.getDate());
                    
                    if (dateOnly >= startDateOnly && dateOnly <= endDateOnly) {
                        dayElement.classList.add('in-range');
                    }
                    if (dateOnly.getTime() === startDateOnly.getTime()) {
                        dayElement.classList.add('start-date');
                    }
                    if (dateOnly.getTime() === endDateOnly.getTime()) {
                        dayElement.classList.add('end-date');
                    }
                } else if (tempStartDate) {
                    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                    const startDateOnly = new Date(tempStartDate.getFullYear(), tempStartDate.getMonth(), tempStartDate.getDate());
                    if (dateOnly.getTime() === startDateOnly.getTime()) {
                        dayElement.classList.add('start-date');
                    }
                }
                
                dayElement.addEventListener('click', () => {
                    // 检查是否为未来日期，如果是则禁止选择
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const clickDate = new Date(date);
                    clickDate.setHours(0, 0, 0, 0);
                    
                    if (clickDate > today) {
                        return; // 禁止选择未来日期
                    }
                    
                    if (!tempStartDate || (tempStartDate && tempEndDate)) {
                        // 开始新的选择
                        tempStartDate = new Date(date);
                        tempEndDate = null;
                    } else {
                        // 选择结束日期
                        if (date < tempStartDate) {
                            tempEndDate = tempStartDate;
                            tempStartDate = new Date(date);
                        } else {
                            tempEndDate = new Date(date);
                        }
                    }
                    renderCalendar();
                });
                
                container.appendChild(dayElement);
            }
        }
        
        // 显示日期选择器
        dateRangePicker.addEventListener('click', () => {
            // 从日期范围显示中解析当前选中的日期
            const dateRangeText = dateRangeDisplay.textContent;
            const [startDateStr, endDateStr] = dateRangeText.split(' 至 ');
            
            // 解析日期字符串 (YYYY-MM-DD 格式)，确保时间部分为00:00:00
            const parseDate = (dateStr) => {
                const [year, month, day] = dateStr.split('-').map(Number);
                const date = new Date(year, month - 1, day);
                date.setHours(0, 0, 0, 0); // 确保时间为00:00:00
                return date;
            };
            
            tempStartDate = parseDate(startDateStr);
            tempEndDate = parseDate(endDateStr);
            selectedStartDate = new Date(tempStartDate);
            selectedEndDate = new Date(tempEndDate);
            currentDate = new Date(tempStartDate);
            renderCalendar();
            datePickerOverlay.style.display = 'flex';
        });
        
        // 隐藏日期选择器
        function hideDatePicker() {
            datePickerOverlay.style.display = 'none';
        }
        
        // 月份导航
        prevMonthBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar();
        });
        
        nextMonthBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar();
        });
        
        // 今天按钮
        todayBtn.addEventListener('click', () => {
            currentDate = new Date();
            renderCalendar();
        });
        
        // 取消按钮
        cancelBtn.addEventListener('click', hideDatePicker);
        
                    // 确定按钮
                    confirmBtn.addEventListener('click', () => {
                        if (tempStartDate && tempEndDate) {
                            selectedStartDate = new Date(tempStartDate);
                            selectedEndDate = new Date(tempEndDate);
                            updateDateDisplay();
                            
                            // 自动将报告周期设置为"自定义"
                            const periodSelect = document.getElementById('periodSelect');
                            if (periodSelect) {
                                periodSelect.value = 'custom';
                                console.log('日期范围已手动选择，自动设置为自定义周期');
                            }
                        }
                        hideDatePicker();
                    });
        
        // 点击背景关闭
        datePickerOverlay.addEventListener('click', (e) => {
            if (e.target === datePickerOverlay) {
                hideDatePicker();
            }
        });
        
        // 初始化显示
        updateDateDisplay();
        
        // 初始化选中日期
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        selectedStartDate = new Date(yesterday);
        selectedEndDate = new Date(yesterday);
    }
    
});
