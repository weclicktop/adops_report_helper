// AdOps Report Helper - Content Script
console.log('AdOps Report Helper loaded');

// 等待页面完全加载
function waitForElement(selector, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const element = document.querySelector(selector);
    if (element) {
      resolve(element);
      return;
    }

    const observer = new MutationObserver((mutations, obs) => {
      const element = document.querySelector(selector);
      if (element) {
        obs.disconnect();
        resolve(element);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Element ${selector} not found within ${timeout}ms`));
    }, timeout);
  });
}

// 显示通知
function showNotification(message, type = 'success') {
  // 移除已存在的通知
  const existingNotification = document.querySelector('.adops-helper-notification');
  if (existingNotification) {
    existingNotification.remove();
  }

  const notification = document.createElement('div');
  notification.className = `adops-helper-notification ${type}`;
  
  // 支持多行文本
  if (message.includes('\n')) {
    const lines = message.split('\n');
    lines.forEach((line, index) => {
      const lineElement = document.createElement('div');
      lineElement.textContent = line;
      if (index > 0) {
        lineElement.style.marginTop = '8px';
        lineElement.style.fontSize = '14px';
        lineElement.style.opacity = '0.9';
      }
      notification.appendChild(lineElement);
    });
  } else {
    notification.textContent = message;
  }
  
  document.body.appendChild(notification);

  // 添加点击关闭功能
  notification.addEventListener('click', () => {
    if (notification.parentNode) {
      notification.remove();
    }
  });

  // 根据类型设置不同的显示时间
  let displayTime = 3000; // 默认3秒
  if (type === 'success') {
    displayTime = 4000; // 成功通知显示4秒
  } else if (type === 'error') {
    displayTime = 5000; // 错误通知显示5秒
  } else if (type === 'info') {
    displayTime = 3000; // 信息通知显示3秒
  }

  setTimeout(() => {
    if (notification.parentNode) {
      // 添加淡出动画
      notification.style.animation = 'fadeOut 0.3s ease-out forwards';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 300);
    }
  }, displayTime);
}

// 高亮元素
function highlightElement(element) {
  element.classList.add('adops-helper-highlight');
  setTimeout(() => {
    element.classList.remove('adops-helper-highlight');
  }, 1000);
}

// 调试函数：打印页面结构信息
function debugPageStructure() {
  console.log('=== 页面结构调试信息 ===');
  
  // 查找所有按钮
  const buttons = document.querySelectorAll('button, input[type="button"], input[type="submit"], [role="button"]');
  console.log('找到的按钮:', buttons.length);
  buttons.forEach((btn, index) => {
    console.log(`按钮 ${index}:`, btn.textContent?.trim() || btn.value?.trim() || '无文本', btn);
  });
  
  // 查找所有下拉框
  const selects = document.querySelectorAll('select, [role="combobox"], [role="listbox"]');
  console.log('找到的下拉框:', selects.length);
  selects.forEach((select, index) => {
    console.log(`下拉框 ${index}:`, select.name || select.className || select.getAttribute('role'), select);
    const options = select.querySelectorAll('option, [role="option"]');
    options.forEach((option, optIndex) => {
      console.log(`  选项 ${optIndex}:`, option.textContent?.trim(), option.value);
    });
  });
  
  // 查找包含特定文本的元素
  const textElements = document.querySelectorAll('*');
  const targetTexts = ['按计费时间归因', '分天', '昨日', '分时', '今日', '按转化时间归因'];
  targetTexts.forEach(text => {
    const elements = Array.from(textElements).filter(el => 
      el.textContent?.includes(text) && el.textContent.trim() === text
    );
    if (elements.length > 0) {
      console.log(`找到文本 "${text}":`, elements);
    }
  });
  
  // 查找所有可点击元素
  const clickableElements = document.querySelectorAll('button, a, [onclick], [role="button"], input[type="button"], input[type="submit"]');
  console.log('找到的可点击元素:', clickableElements.length);
  
  // 查找所有包含时间相关文本的元素
  console.log('=== 查找时间相关元素 ===');
  const timeElements = Array.from(textElements).filter(el => {
    const text = el.textContent?.trim() || '';
    return text.includes('分天') || text.includes('昨日') || text.includes('分时') || text.includes('今日');
  });
  console.log('时间相关元素:', timeElements.length);
  timeElements.forEach((el, index) => {
    console.log(`时间元素 ${index}:`, el.textContent?.trim(), el.tagName, el);
  });
  
  // 查找所有下拉框选项
  console.log('=== 查找所有下拉框选项 ===');
  selects.forEach((select, selectIndex) => {
    const options = select.querySelectorAll('option, [role="option"], li, div[role="option"]');
    console.log(`下拉框 ${selectIndex} 的所有选项:`);
    options.forEach((option, optIndex) => {
      const text = option.textContent?.trim();
      if (text) {
        console.log(`  选项 ${optIndex}: "${text}"`, option);
      }
    });
  });
  
  console.log('=== 调试信息结束 ===');
}

// 简单的元素查找函数
function findElementSimple(text, elementType = 'any') {
  console.log(`简单查找: "${text}", 类型: ${elementType}`);
  
  if (elementType === 'button') {
    // 查找按钮
    const buttons = document.querySelectorAll('button, input[type="button"], input[type="submit"], [role="button"]');
    for (let button of buttons) {
      const buttonText = button.textContent?.trim() || button.value?.trim() || '';
      if (buttonText === text || buttonText.includes(text)) {
        console.log(`简单查找找到按钮:`, button, buttonText);
        return button;
      }
    }
  } else if (elementType === 'select') {
    // 查找下拉框
    const selects = document.querySelectorAll('select, [role="combobox"]');
    for (let select of selects) {
      const options = select.querySelectorAll('option, [role="option"]');
      for (let option of options) {
        if (option.textContent?.includes(text)) {
          console.log(`简单查找找到下拉框:`, select, option.textContent);
          return select;
        }
      }
    }
  }
  
  return null;
}

// 智能元素查找函数 - 专门处理复杂页面结构
function findElementSmart(text, elementType = 'any') {
  console.log(`智能查找: "${text}", 类型: ${elementType}`);
  
  // 扩展的选择器列表
  const selectors = {
    button: [
      'button', 'input[type="button"]', 'input[type="submit"]', 
      '[role="button"]', 'a[role="button"]', 'div[role="button"]',
      'span[role="button"]', '[onclick]', '.btn', '.button'
    ],
    select: [
      'select', '[role="combobox"]', '[role="listbox"]',
      '.select', '.dropdown', '.picker', '.ad-report-select'
    ]
  };
  
  // 方法1: 直接文本匹配
  const allElements = document.querySelectorAll('*');
  for (let element of allElements) {
    const elementText = element.textContent?.trim() || '';
    if (elementText === text) {
      console.log(`直接文本匹配找到:`, element);
      return element;
    }
  }
  
  // 方法2: 包含文本匹配
  for (let element of allElements) {
    const elementText = element.textContent?.trim() || '';
    if (elementText.includes(text)) {
      console.log(`包含文本匹配找到:`, element, elementText);
      return element;
    }
  }
  
  // 方法3: 根据类型查找
  if (elementType === 'button') {
    for (let selector of selectors.button) {
      const elements = document.querySelectorAll(selector);
      for (let element of elements) {
        const elementText = element.textContent?.trim() || element.value?.trim() || '';
        if (elementText.includes(text)) {
          console.log(`按钮类型匹配找到:`, element, elementText);
          return element;
        }
      }
    }
  } else if (elementType === 'select') {
    for (let selector of selectors.select) {
      const elements = document.querySelectorAll(selector);
      for (let element of elements) {
        // 检查元素本身
        const elementText = element.textContent?.trim() || '';
        if (elementText.includes(text)) {
          console.log(`下拉框类型匹配找到:`, element, elementText);
          return element;
        }
        
        // 检查选项 - 扩展选择器以匹配支付宝的组件结构
        const options = element.querySelectorAll('option, [role="option"], li, div[role="option"], span, .ad-report-select-selection-item');
        for (let option of options) {
          const optionText = option.textContent?.trim() || '';
          if (optionText.includes(text)) {
            console.log(`下拉框选项匹配找到:`, element, optionText);
            return element;
          }
        }
      }
    }
  }
  
  // 方法4: 专门针对支付宝组件的查找
  if (elementType === 'select') {
    // 查找支付宝的下拉框组件
    const adSelects = document.querySelectorAll('.ad-report-select, [class*="ad-report-select"]');
    console.log(`找到支付宝下拉框组件: ${adSelects.length} 个`);
    
    for (let select of adSelects) {
      // 查找选择项
      const selectionItems = select.querySelectorAll('.ad-report-select-selection-item, [class*="selection-item"]');
      console.log(`下拉框选项数量: ${selectionItems.length}`);
      
      for (let item of selectionItems) {
        const itemText = item.textContent?.trim() || '';
        console.log(`检查选项: "${itemText}"`);
        if (itemText.includes(text)) {
          console.log(`支付宝组件匹配找到:`, select, itemText);
          return select;
        }
      }
    }
  }
  
  // 方法5: 模糊匹配
  const fuzzyTexts = {
    '分天': ['天', '日', 'day', 'daily'],
    '昨日': ['昨天', 'yesterday', '昨天'],
    '按计费时间归因': ['计费', '归因', 'billing']
  };
  
  if (fuzzyTexts[text]) {
    for (let fuzzyText of fuzzyTexts[text]) {
      for (let element of allElements) {
        const elementText = element.textContent?.trim() || '';
        if (elementText.includes(fuzzyText)) {
          console.log(`模糊匹配找到:`, element, elementText, `(匹配词: ${fuzzyText})`);
          return element;
        }
      }
    }
  }
  
  console.warn(`智能查找未找到元素: "${text}"`);
  return null;
}

// 更强大的元素查找函数
function findElementByMultipleMethods(text, elementType = 'any') {
  console.log(`开始查找元素: "${text}", 类型: ${elementType}`);
  
  // 首先尝试简单方法
  const simpleResult = findElementSimple(text, elementType);
  if (simpleResult) {
    return simpleResult;
  }
  
  // 然后尝试智能方法
  const smartResult = findElementSmart(text, elementType);
  if (smartResult) {
    return smartResult;
  }
  
  const methods = [
    // 方法1: 精确文本匹配
    () => {
      const allElements = document.querySelectorAll('*');
      for (let element of allElements) {
        if (element.textContent?.trim() === text) {
          return element;
        }
      }
      return null;
    },
    
    // 方法2: 包含文本匹配
    () => {
      const allElements = document.querySelectorAll('*');
      for (let element of allElements) {
        if (element.textContent?.includes(text)) {
          return element;
        }
      }
      return null;
    },
    
    // 方法3: 根据元素类型查找
    () => {
      if (elementType === 'button') {
        const buttons = document.querySelectorAll('button, input[type="button"], input[type="submit"], [role="button"]');
        for (let button of buttons) {
          if (button.textContent?.includes(text) || button.value?.includes(text)) {
            return button;
          }
        }
      } else if (elementType === 'select') {
        const selects = document.querySelectorAll('select, [role="combobox"]');
        for (let select of selects) {
          const options = select.querySelectorAll('option, [role="option"]');
          for (let option of options) {
            if (option.textContent?.includes(text)) {
              return select;
            }
          }
        }
      }
      return null;
    },
    
    // 方法4: 通过父元素查找
    () => {
      const allElements = document.querySelectorAll('*');
      for (let element of allElements) {
        if (element.textContent?.includes(text)) {
          // 查找父元素中的按钮或下拉框
          let parent = element.parentElement;
          while (parent) {
            if (parent.tagName === 'BUTTON' || parent.tagName === 'SELECT' || 
                parent.getAttribute('role') === 'button' || parent.getAttribute('role') === 'combobox') {
              return parent;
            }
            parent = parent.parentElement;
          }
        }
      }
      return null;
    }
  ];
  
  for (let i = 0; i < methods.length; i++) {
    try {
      console.log(`尝试方法 ${i + 1}...`);
      const element = methods[i]();
      if (element) {
        console.log(`通过方法 ${i + 1} 找到元素 "${text}":`, element);
        return element;
      }
    } catch (error) {
      console.warn(`查找方法 ${i + 1} 出错:`, error);
    }
  }
  
  console.warn(`所有方法都未找到元素: "${text}"`);
  return null;
}

// 专门针对支付宝组件的设置函数
async function setAlipayComponents() {
  console.log('开始设置支付宝组件...');
  let successCount = 0;
  
  try {
    // 1. 设置时间单位为"分天"
    console.log('设置时间单位...');
    const unitSelects = document.querySelectorAll('.ad-report-select, [class*="ad-report-select"]');
    console.log(`找到支付宝下拉框: ${unitSelects.length} 个`);
    
    for (let select of unitSelects) {
      // 查找包含"单位"文本的下拉框
      const unitLabel = select.querySelector('.ad-report-select-prefix, [class*="prefix"]');
      if (unitLabel && unitLabel.textContent?.includes('单位')) {
        console.log('找到单位下拉框:', select);
        
        // 点击下拉框打开选项
        const trigger = select.querySelector('.ad-report-select-selector, [class*="selector"]');
        if (trigger) {
          console.log('点击下拉框触发器...');
          trigger.click();
          
          // 等待选项出现
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // 查找"分天"选项 - 专门针对支付宝组件的结构
          console.log('查找分天选项...');
          
          // 方法1: 查找当前显示的选择项，如果已经是"分天"就不需要点击
          const currentSelection = select.querySelector('.ad-report-select-selection-item');
          if (currentSelection && currentSelection.textContent?.trim() === '分天') {
            console.log('当前已经是"分天"，无需更改');
            successCount++;
            break;
          }
          
          // 方法2: 查找下拉框选项列表中的"分天"选项
          // 支付宝的下拉框选项通常在打开后出现在DOM中
          const dropdownSelectors = [
            '.ad-report-select-dropdown .ad-report-select-selection-item',
            '.ant-select-dropdown .ant-select-item',
            '[class*="dropdown"] .ad-report-select-selection-item',
            '.ad-report-select-selection-item[title="分天"]',
            'span[title="分天"]',
            '.ad-report-select-dropdown span',
            '.ant-select-dropdown span',
            '[class*="dropdown"] span'
          ];
          
          let dayOption = null;
          for (let selector of dropdownSelectors) {
            const options = document.querySelectorAll(selector);
            console.log(`使用选择器 "${selector}" 找到 ${options.length} 个选项`);
            
            for (let option of options) {
              const text = option.textContent?.trim();
              console.log(`  检查选项: "${text}"`);
              if (text === '分天') {
                dayOption = option;
                console.log('  ✓ 找到"分天"选项!', option);
                break;
              }
            }
            if (dayOption) break;
          }
          
          if (dayOption) {
            dayOption.click();
            console.log('点击了分天选项');
            successCount++;
            break;
          } else {
            // 方法3: 等待更长时间，然后再次查找
            console.log('等待更长时间后重新查找...');
            setTimeout(() => {
              const allElements = document.querySelectorAll('*');
              const dayElements = Array.from(allElements).filter(el => {
                const text = el.textContent?.trim();
                return text === '分天' && el.offsetParent !== null;
              });
              
              console.log(`找到 ${dayElements.length} 个可见的"分天"元素`);
              if (dayElements.length > 0) {
                dayElements[0].click();
                console.log('点击了分天元素');
                successCount++;
              } else {
                console.log('仍然未找到"分天"选项');
              }
            }, 2000);
          }
        }
        break;
      }
    }
    
    // 2. 设置周期为"昨日"
    console.log('设置周期...');
    for (let select of unitSelects) {
      // 查找包含"周期"文本的下拉框
      const periodLabel = select.querySelector('.ad-report-select-prefix, [class*="prefix"]');
      if (periodLabel && periodLabel.textContent?.includes('周期')) {
        console.log('找到周期下拉框:', select);
        
        // 点击下拉框打开选项
        const trigger = select.querySelector('.ad-report-select-selector, [class*="selector"]');
        if (trigger) {
          trigger.click();
          console.log('点击了周期下拉框触发器');
          
          // 等待选项出现
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // 查找"昨日"选项并点击 - 扩展选择器
          const yesterdaySelectors = [
            '.ad-report-select-selection-item[title="昨日"]',
            '.ad-report-select-selection-item:contains("昨日")',
            '[class*="selection-item"][title="昨日"]',
            '[class*="selection-item"]:contains("昨日")',
            '.ant-select-item-option:contains("昨日")',
            '.ant-select-item:contains("昨日")',
            '[role="option"]:contains("昨日")',
            'li:contains("昨日")',
            'div:contains("昨日")',
            'span:contains("昨日")'
          ];
          
          let yesterdayOption = null;
          for (let selector of yesterdaySelectors) {
            try {
              yesterdayOption = select.querySelector(selector);
              if (yesterdayOption) {
                console.log(`通过选择器找到昨日选项: ${selector}`, yesterdayOption);
                break;
              }
            } catch (error) {
              console.warn(`选择器 ${selector} 出错:`, error);
            }
          }
          
          if (yesterdayOption) {
            yesterdayOption.click();
            console.log('点击了昨日选项');
            successCount++;
            break;
          } else {
            // 尝试查找包含"昨日"文本的选项 - 更广泛的搜索
            const allOptions = select.querySelectorAll('*');
            console.log(`在下拉框中查找昨日选项，总元素数: ${allOptions.length}`);
            
            for (let option of allOptions) {
              const text = option.textContent?.trim();
              if (text === '昨日') {
                console.log('找到精确匹配的昨日选项:', option, text);
                option.click();
                successCount++;
                break;
              } else if (text && text.includes('昨日')) {
                console.log('找到包含昨日的选项:', option, text);
                option.click();
                successCount++;
                break;
              }
            }
          }
        }
        break;
      }
    }
    
    console.log(`支付宝组件设置完成，成功设置 ${successCount} 项`);
    return successCount;
    
  } catch (error) {
    console.error('设置支付宝组件时出错:', error);
    return 0;
  }
}

// 手动设置参数 - 当自动查找失败时的备用方案
async function tryManualSetup() {
  console.log('开始手动设置参数...');
  let manualSuccess = 0;
  
  try {
    // 首先尝试支付宝组件设置
    const alipayResult = await setAlipayComponents();
    if (alipayResult > 0) {
      return alipayResult;
    }
    
    // 如果支付宝组件设置失败，尝试通用方法
    // 尝试查找任何包含"分天"的元素并点击
    const dayElements = Array.from(document.querySelectorAll('*')).filter(el => {
      const text = el.textContent?.trim() || '';
      return text.includes('分天') || text.includes('天') || text.includes('day');
    });
    
    if (dayElements.length > 0) {
      console.log('找到可能的时间单位元素:', dayElements.length);
      for (let element of dayElements) {
        try {
          element.click();
          console.log('点击了时间单位元素:', element.textContent?.trim());
          manualSuccess++;
          break;
        } catch (error) {
          console.warn('点击时间单位元素失败:', error);
        }
      }
    }
    
    // 尝试查找任何包含"昨日"的元素并点击
    const yesterdayElements = Array.from(document.querySelectorAll('*')).filter(el => {
      const text = el.textContent?.trim() || '';
      return text.includes('昨日') || text.includes('昨天') || text.includes('yesterday');
    });
    
    if (yesterdayElements.length > 0) {
      console.log('找到可能的周期元素:', yesterdayElements.length);
      for (let element of yesterdayElements) {
        try {
          element.click();
          console.log('点击了周期元素:', element.textContent?.trim());
          manualSuccess++;
          break;
        } catch (error) {
          console.warn('点击周期元素失败:', error);
        }
      }
    }
    
    // 尝试查找任何包含"计费"的元素并点击
    const billingElements = Array.from(document.querySelectorAll('*')).filter(el => {
      const text = el.textContent?.trim() || '';
      return text.includes('计费') || text.includes('归因') || text.includes('billing');
    });
    
    if (billingElements.length > 0) {
      console.log('找到可能的归因方式元素:', billingElements.length);
      for (let element of billingElements) {
        try {
          element.click();
          console.log('点击了归因方式元素:', element.textContent?.trim());
          manualSuccess++;
          break;
        } catch (error) {
          console.warn('点击归因方式元素失败:', error);
        }
      }
    }
    
    console.log(`手动设置完成，成功设置 ${manualSuccess} 项`);
    return manualSuccess;
    
  } catch (error) {
    console.error('手动设置时出错:', error);
    return 0;
  }
}

// 自动设置报告参数
async function setReportParameters() {
  try {
    console.log('开始设置报告参数...');
    showNotification('正在设置报告参数...', 'info');
    
    // 先调试页面结构
    debugPageStructure();

    let successCount = 0;
    const totalSteps = 3;

    // 1. 设置归因方式为"按计费时间归因"
    try {
      console.log('正在查找归因方式按钮...');
      
      const billingTimeButton = findElementByMultipleMethods('按计费时间归因', 'button');
      
      if (billingTimeButton) {
        console.log('找到归因方式按钮:', billingTimeButton);
        highlightElement(billingTimeButton);
        
        // 尝试点击
        try {
          billingTimeButton.click();
          console.log('已点击归因方式按钮');
          
          // 等待一下让状态更新
          await new Promise(resolve => setTimeout(resolve, 500));
          
          console.log('已设置归因方式为：按计费时间归因');
          successCount++;
        } catch (clickError) {
          console.error('点击归因方式按钮时出错:', clickError);
        }
      } else {
        console.warn('未找到"按计费时间归因"按钮');
      }
    } catch (error) {
      console.error('设置归因方式时出错:', error);
    }

    // 2. 设置时间单位为"分天"
    try {
      console.log('正在查找时间单位下拉框...');
      
      const unitDropdown = findElementByMultipleMethods('分天', 'select');
      
      if (unitDropdown) {
        console.log('找到时间单位下拉框:', unitDropdown);
        const options = unitDropdown.querySelectorAll('option, [role="option"]');
        let optionFound = false;
        
        for (let option of options) {
          if (option.textContent?.includes('分天')) {
            try {
              unitDropdown.value = option.value;
              unitDropdown.dispatchEvent(new Event('change', { bubbles: true }));
              highlightElement(unitDropdown);
              console.log('已设置时间单位为：分天');
              successCount++;
              optionFound = true;
              break;
            } catch (setError) {
              console.error('设置时间单位选项时出错:', setError);
            }
          }
        }
        
        if (!optionFound) {
          console.warn('未找到包含"分天"的选项');
        }
      } else {
        console.warn('未找到包含"分天"选项的下拉框');
      }
    } catch (error) {
      console.error('设置时间单位时出错:', error);
    }

    // 3. 设置周期为"昨日"
    try {
      console.log('正在查找周期下拉框...');
      
      const periodDropdown = findElementByMultipleMethods('昨日', 'select');
      
      if (periodDropdown) {
        console.log('找到周期下拉框:', periodDropdown);
        const options = periodDropdown.querySelectorAll('option, [role="option"]');
        let optionFound = false;
        
        for (let option of options) {
          if (option.textContent?.includes('昨日')) {
            try {
              periodDropdown.value = option.value;
              periodDropdown.dispatchEvent(new Event('change', { bubbles: true }));
              highlightElement(periodDropdown);
              console.log('已设置周期为：昨日');
              successCount++;
              optionFound = true;
              break;
            } catch (setError) {
              console.error('设置周期选项时出错:', setError);
            }
          }
        }
        
        if (!optionFound) {
          console.warn('未找到包含"昨日"的选项');
        }
      } else {
        console.warn('未找到包含"昨日"选项的下拉框');
      }
    } catch (error) {
      console.error('设置周期时出错:', error);
    }

    // 4. 触发查询按钮（如果存在）
    try {
      console.log('正在查找查询按钮...');
      
      const queryButton = findElementByMultipleMethods('查询', 'button') || 
                         findElementByMultipleMethods('搜索', 'button');
      
      if (queryButton) {
        console.log('找到查询按钮:', queryButton);
        highlightElement(queryButton);
        
        try {
          queryButton.click();
          console.log('已触发查询');
        } catch (clickError) {
          console.error('点击查询按钮时出错:', clickError);
        }
      } else {
        console.warn('未找到查询按钮');
      }
    } catch (error) {
      console.error('触发查询时出错:', error);
    }

    // 如果所有方法都失败，尝试手动设置
    if (successCount === 0) {
      console.log('尝试手动设置参数...');
      const manualResult = await tryManualSetup();
      if (manualResult > 0) {
        successCount = manualResult;
      }
    }

    // 显示结果
    if (successCount > 0) {
      showNotification(`参数设置完成！成功设置 ${successCount}/${totalSteps} 项`, 'success');
      console.log(`报告参数设置完成！成功设置 ${successCount}/${totalSteps} 项`);
    } else {
      showNotification('未找到可设置的元素，请检查页面是否正确加载', 'warning');
      console.log('未找到可设置的元素');
      console.log('建议：请运行页面分析工具获取更多信息');
    }

    return successCount > 0;

  } catch (error) {
    console.error('设置报告参数时出错：', error);
    showNotification('设置参数时出错，请重试', 'error');
    return false;
  }
}

// 监听来自popup的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('收到消息:', request);
  
  if (request.action === 'ping') {
    // 响应ping请求，确认content script可用
    console.log('Content script响应ping');
    sendResponse({ success: true, message: 'Content script is ready' });
    return true;
  } else if (request.action === 'showNotification') {
    // 显示通知消息（所有页面都支持）
    console.log('显示通知:', request.message, request.type);
    showNotification(request.message, request.type || 'info');
    sendResponse({ success: true });
    return true;
  } else if (request.action === 'downloadReport') {
    // 只有在目标页面才处理下载报告
    if (!isTargetPage) {
      console.log('非目标页面，拒绝下载报告请求');
      sendResponse({ success: false, message: '请在正确的页面使用此功能' });
      return true;
    }
    const settings = request.settings || {};
    downloadReport(settings).then(success => {
      sendResponse({ success: success });
    });
    return true; // 保持消息通道开放
  }
});


// 获取报告列表
async function fetchReportList() {
  try {
    // 从页面获取ctoken
    const ctoken = getCtokenFromPage();
    const url = `https://admgr-api.alipay.com/ad/portal/downloadTask/reportPage.json?ctoken=${ctoken}&principalId=0&current=1&pageSize=50`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Referer': window.location.href,
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('报告列表响应:', result);
    
    if (result.success && result.result && result.result.list) {
      return result.result.list;
    } else {
      throw new Error('获取报告列表失败');
    }
    
  } catch (error) {
    console.error('获取报告列表失败:', error);
    throw error;
  }
}


// 下载报告
function downloadReport(report, userSettings = {}) {
  try {
    console.log('开始下载报告:', report);
    
    // 从当前页面获取ctoken
    const ctoken = getCtokenFromPage();
    if (!ctoken) {
      showNotification('无法获取认证令牌，请刷新页面后重试', 'error');
      return;
    }
    
    // 从fileUrlList中提取detailId
    let detailId = null;
    if (report.fileUrlList && report.fileUrlList.length > 0) {
      const fileUrl = report.fileUrlList[0];
      const detailIdMatch = fileUrl.match(/detailId=(\d+)/);
      if (detailIdMatch) {
        detailId = detailIdMatch[1];
      }
    }
    
    if (!detailId) {
      showNotification('无法获取下载ID', 'error');
      return;
    }
    
    // 构建下载URL，使用正确的参数格式
    const downloadUrl = `https://admgr-api.alipay.com/ad/portal/downloadTask/download.json?ctToken=${ctoken}&detailId=${detailId}&ctoken=${ctoken}`;
    console.log('下载URL:', downloadUrl);
    console.log('使用的detailId:', detailId);
    
    // 使用fetch下载文件
    fetch(downloadUrl, {
      method: 'GET',
      headers: {
        'Referer': window.location.href,
        'Accept': 'text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,*/*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      credentials: 'include'
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // 检查响应内容类型
      const contentType = response.headers.get('content-type');
      console.log('响应内容类型:', contentType);
      
      // 如果是JSON响应，可能是错误信息
      if (contentType && contentType.includes('application/json')) {
        return response.json().then(data => {
          console.log('JSON响应:', data);
          if (data.code && data.code !== 0) {
            throw new Error(data.msg || '下载失败');
          }
          // 如果JSON响应正常，转换为blob
          return new Blob([JSON.stringify(data)], { type: 'application/json' });
        });
      }
      
      return response.blob();
    })
    .then(blob => {
      // 检查blob内容
      console.log('下载的blob大小:', blob.size);
      console.log('下载的blob类型:', blob.type);
      
      // 生成自定义文件名
      const originalFileName = report.taskName || '报告';
      const attribution = userSettings.attribution || 'CHARGE_TIME';
      const timeUnit = userSettings.timeUnit || 'DAY';
      const reportPrefix = userSettings.reportPrefix || '';
      const customFileName = generateCustomFileName(originalFileName, attribution, timeUnit, reportPrefix);
      
      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${customFileName}.csv`;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // 清理URL对象
      window.URL.revokeObjectURL(url);
      
      showNotification(`下载完成: ${customFileName}`, 'success');
    })
    .catch(error => {
      console.error('下载文件时出错:', error);
      showNotification('下载失败，请重试', 'error');
    });
    
  } catch (error) {
    console.error('下载报告时出错:', error);
    showNotification('下载失败，请重试', 'error');
  }
}

// 从页面获取ctoken
function getCtokenFromPage() {
  // 尝试从URL参数中获取
  const urlParams = new URLSearchParams(window.location.search);
  let ctoken = urlParams.get('ctoken');
  
  if (ctoken) {
    return ctoken;
  }
  
  // 尝试从localStorage获取
  try {
    const stored = localStorage.getItem('ctoken');
    if (stored) {
      return stored;
    }
  } catch (e) {
    console.log('无法从localStorage获取ctoken');
  }
  
  // 尝试从cookie获取
  try {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'ctoken' || name === 'ctToken') {
        return value;
      }
    }
  } catch (e) {
    console.log('无法从cookie获取ctoken');
  }
  
  // 使用默认值（从之前的请求中获取）
  return 'AVjdkfdVdHNQMmHM';
}

// 从页面获取账户名
function getAccountName() {
  try {
    // 根据截图3，精确查找公司名称
    // 查找包含公司名称的元素，通常在用户信息区域
    const companySelectors = [
      '[class*="userNameText"]',  // 根据截图3中的类名
      '[class*="userName"]',
      '.user-name',
      '.account-name', 
      '.username',
      '[class*="user"]',
      '[class*="account"]',
      '.ant-dropdown-trigger',
      '.user-info',
      '.header-user'
    ];
    
    for (const selector of companySelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent && element.textContent.trim()) {
        const fullText = element.textContent.trim();
        console.log('找到用户信息文本:', fullText);
        
        // 提取公司名称，去掉"代理"和"员工账户"等前缀后缀
        let companyName = fullText;
        
        // 去掉"代理"前缀
        if (companyName.startsWith('代理')) {
          companyName = companyName.substring(2);
        }
        
        // 去掉"员工账户"后缀
        if (companyName.endsWith('员工账户')) {
          companyName = companyName.replace(/员工账户$/, '');
        }
        
        // 去掉其他可能的前缀后缀
        companyName = companyName.replace(/^代理/, '').replace(/员工账户$/, '').trim();
        
        // 确保是公司名称（包含"公司"或"有限"等关键词）
        if (companyName.includes('公司') || companyName.includes('有限') || companyName.includes('集团')) {
          console.log('提取到公司名称:', companyName);
          return companyName;
        }
      }
    }
    
    // 尝试从页面内容中查找公司名称
    const textContent = document.body.textContent;
    const companyMatch = textContent.match(/([^，。\s]{2,30}(?:公司|有限|集团))/);
    if (companyMatch) {
      let companyName = companyMatch[1];
      // 清理公司名称
      companyName = companyName.replace(/^代理/, '').replace(/员工账户$/, '').trim();
      console.log('从页面内容获取公司名称:', companyName);
      return companyName;
    }
    
    console.log('未找到公司名称，使用默认值');
    return '未知账户';
    
  } catch (error) {
    console.error('获取账户名时出错:', error);
    return '未知账户';
  }
}

// 生成自定义文件名
function generateCustomFileName(originalFileName, attribution, timeUnit, reportPrefix = '') {
  try {
    // 确定使用的前缀：如果用户输入了报告前缀则使用，否则使用账户名
    let fileNamePrefix;
    
    if (reportPrefix && reportPrefix.trim()) {
      // 使用用户自定义的前缀
      fileNamePrefix = reportPrefix.trim();
      console.log('使用自定义前缀:', fileNamePrefix);
    } else {
      // 使用账户名作为前缀
      fileNamePrefix = getAccountName();
      console.log('使用账户名作为前缀:', fileNamePrefix);
    }
    
    // 转换归因方式
    const attributionText = attribution === 'CHARGE_TIME' ? '计费' : '转化';
    
    // 转换时间单位
    const timeUnitText = timeUnit === 'HOUR' ? '分时' : '分天';
    
    // 构建新的文件名
    const customFileName = `${fileNamePrefix}_${attributionText}_${timeUnitText}_${originalFileName}`;
    
    console.log('生成自定义文件名:', customFileName);
    console.log('原始文件名:', originalFileName);
    console.log('文件名前缀:', fileNamePrefix);
    console.log('归因方式:', attributionText);
    console.log('时间单位:', timeUnitText);
    
    return customFileName;
    
  } catch (error) {
    console.error('生成自定义文件名时出错:', error);
    return originalFileName; // 出错时返回原始文件名
  }
}

// 自动检测和下载功能
// 存储所有正在检测的任务
const activeDownloadChecks = new Map();
const MAX_AUTO_DOWNLOAD_ATTEMPTS = 20; // 最多尝试20次（约2分钟）
const AUTO_DOWNLOAD_INTERVAL = 6000; // 每6秒检测一次

function startAutoDownloadCheck(taskId, taskName, userSettings = {}) {
  console.log('开始自动检测下载:', { taskId, taskName, userSettings });
  
  // 如果该任务已经在检测中，先清除旧的检测
  if (activeDownloadChecks.has(taskId)) {
    const existingCheck = activeDownloadChecks.get(taskId);
    clearInterval(existingCheck.interval);
    activeDownloadChecks.delete(taskId);
  }
  
  let attempts = 0;
  
  // 开始定期检测
  const interval = setInterval(async () => {
    attempts++;
    console.log(`任务 ${taskId} 自动检测下载 - 第 ${attempts} 次尝试`);
    
    try {
      // 获取报告列表
      const reportList = await fetchReportList();
      if (!reportList || !reportList.length) {
        console.log('未找到报告列表');
        return;
      }
      
      // 查找目标报告 - 使用taskId匹配，但下载时使用fileUrlList中的detailId
      const targetReport = reportList.find(report => 
        report.taskId == taskId && 
        report.status === 'COULD_DOWNLOAD' && 
        report.fileUrlList && 
        report.fileUrlList.length > 0
      );
      
      if (targetReport) {
        console.log('找到可下载的报告，开始自动下载:', targetReport);
        
        // 清除该任务的检测
        clearInterval(interval);
        activeDownloadChecks.delete(taskId);
        
        // 自动下载
        await autoDownloadReport(targetReport, userSettings);
        
      } else {
        console.log(`任务 ${taskId} 报告尚未准备好，继续等待...`);
        
        // 检查是否超过最大尝试次数
        if (attempts >= MAX_AUTO_DOWNLOAD_ATTEMPTS) {
          console.log(`任务 ${taskId} 自动检测超时，停止检测`);
          clearInterval(interval);
          activeDownloadChecks.delete(taskId);
          showNotification(`任务 ${taskName} 自动检测超时，请手动检测下载`, 'warning');
        }
      }
      
    } catch (error) {
      console.error(`任务 ${taskId} 自动检测时出错:`, error);
      
      // 检查是否超过最大尝试次数
      if (attempts >= MAX_AUTO_DOWNLOAD_ATTEMPTS) {
        console.log(`任务 ${taskId} 自动检测失败次数过多，停止检测`);
        clearInterval(interval);
        activeDownloadChecks.delete(taskId);
        showNotification(`任务 ${taskName} 自动检测失败，请手动检测下载`, 'error');
      }
    }
  }, AUTO_DOWNLOAD_INTERVAL);
  
  // 存储该任务的检测信息
  activeDownloadChecks.set(taskId, {
    interval: interval,
    taskName: taskName,
    attempts: 0
  });
}

// 清理所有检测
function clearAllDownloadChecks() {
  console.log('清理所有自动检测任务');
  for (const [taskId, check] of activeDownloadChecks) {
    clearInterval(check.interval);
    console.log(`清理任务 ${taskId} 的检测`);
  }
  activeDownloadChecks.clear();
}

// 页面卸载时清理所有检测
window.addEventListener('beforeunload', clearAllDownloadChecks);

// 自动下载报告
async function autoDownloadReport(report, userSettings = {}) {
  try {
    console.log('开始自动下载报告:', report);
    showNotification(`正在自动下载: ${report.taskName}`, 'info');
    
    // 从当前页面获取ctoken
    const ctoken = getCtokenFromPage();
    if (!ctoken) {
      showNotification('无法获取认证令牌，请手动下载', 'error');
      return;
    }
    
    // 从fileUrlList中提取detailId
    let detailId = null;
    if (report.fileUrlList && report.fileUrlList.length > 0) {
      const fileUrl = report.fileUrlList[0];
      const detailIdMatch = fileUrl.match(/detailId=(\d+)/);
      if (detailIdMatch) {
        detailId = detailIdMatch[1];
      }
    }
    
    if (!detailId) {
      showNotification('无法获取下载ID，请手动下载', 'error');
      return;
    }
    
    // 构建下载URL
    const downloadUrl = `https://admgr-api.alipay.com/ad/portal/downloadTask/download.json?ctToken=${ctoken}&detailId=${detailId}&ctoken=${ctoken}`;
    console.log('自动下载URL:', downloadUrl);
    console.log('使用的detailId:', detailId);
    
    // 使用fetch下载文件
    const response = await fetch(downloadUrl, {
      method: 'GET',
      headers: {
        'Referer': window.location.href,
        'Accept': 'text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,*/*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // 检查响应内容类型
    const contentType = response.headers.get('content-type');
    console.log('自动下载响应内容类型:', contentType);
    
    let blob;
    
    // 如果是JSON响应，可能是错误信息
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      console.log('自动下载JSON响应:', data);
      if (data.code && data.code !== 0) {
        throw new Error(data.msg || '下载失败');
      }
      // 如果JSON响应正常，转换为blob
      blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    } else {
      blob = await response.blob();
    }
    
    // 检查blob内容
    console.log('自动下载的blob大小:', blob.size);
    console.log('自动下载的blob类型:', blob.type);
    
    // 生成自定义文件名
    const originalFileName = report.taskName || '报告';
    const attribution = userSettings.attribution || 'CHARGE_TIME';
    const timeUnit = userSettings.timeUnit || 'DAY';
    const reportPrefix = userSettings.reportPrefix || '';
    const customFileName = generateCustomFileName(originalFileName, attribution, timeUnit, reportPrefix);
    
    // 创建下载链接
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${customFileName}.csv`;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // 清理URL对象
    window.URL.revokeObjectURL(url);
    
    showNotification(`自动下载完成: ${customFileName}`, 'success');
    console.log('自动下载完成:', customFileName);
    
  } catch (error) {
    console.error('自动下载时出错:', error);
    showNotification('自动下载失败，请手动下载', 'error');
  }
}

// 检查是否在目标页面
const isTargetPage = window.location.href.includes('adops.alipay.com/report/agent/') || 
                     window.location.href.includes('adops.alipay.com/report/data-overview');

// 页面加载完成后的初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (isTargetPage) {
      console.log('AdOps Report Helper: 目标页面加载完成，插件已就绪');
    } else {
      console.log('AdOps Report Helper: 非目标页面，仅提供通知功能');
    }
  });
} else {
  if (isTargetPage) {
    console.log('AdOps Report Helper: 目标页面已加载，插件已就绪');
  } else {
    console.log('AdOps Report Helper: 非目标页面，仅提供通知功能');
  }
}

// 添加辅助函数：查找包含特定文本的元素
function findElementByText(selector, text) {
  const elements = document.querySelectorAll(selector);
  for (let element of elements) {
    if (element.textContent.includes(text)) {
      return element;
    }
  }
  return null;
}

// 重写waitForElement函数以支持文本查找
function waitForElementByText(text, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const element = findElementByText('*', text);
    if (element) {
      resolve(element);
      return;
    }

    const observer = new MutationObserver((mutations, obs) => {
      const element = findElementByText('*', text);
      if (element) {
        obs.disconnect();
        resolve(element);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Element with text "${text}" not found within ${timeout}ms`));
    }, timeout);
  });
}

// 防抖变量
let isGenerating = false;
let lastGenerateTime = 0;
const GENERATE_COOLDOWN = 3000; // 3秒冷却时间

// 生成报告功能
async function downloadReport(settings = {}) {
  try {
    // 检查是否正在生成中
    if (isGenerating) {
      showNotification('报告正在生成中，请稍候...', 'warning');
      return { success: false, message: '报告正在生成中，请稍候...' };
    }
    
    // 检查冷却时间
    const now = Date.now();
    if (now - lastGenerateTime < GENERATE_COOLDOWN) {
      const remainingTime = Math.ceil((GENERATE_COOLDOWN - (now - lastGenerateTime)) / 1000);
      showNotification(`请等待 ${remainingTime} 秒后再试`, 'warning');
      return { success: false, message: `请等待 ${remainingTime} 秒后再试` };
    }
    
    isGenerating = true;
    lastGenerateTime = now;
    
    console.log('开始生成报告...');
    console.log('用户设置:', settings);
    showNotification('正在生成报告...', 'info');
    
    // 直接发送请求
    const result = await tryDirectRequest(settings);
    isGenerating = false;
    
    // 如果生成成功，开始自动检测和下载
    if (result.success && result.taskId) {
      console.log('报告生成成功，开始自动检测下载...');
      showNotification('报告生成成功，正在自动检测下载...', 'info');
      
      // 保存用户设置到全局变量，供手动下载使用
      window.lastUserSettings = settings;
      
      // 延迟5秒后开始检测
      setTimeout(() => {
        startAutoDownloadCheck(result.taskId, result.taskName, settings);
      }, 5000);
    }
    
    return result.success;
    
  } catch (error) {
    console.error('生成报告时出错:', error);
    showNotification('生成报告时出错，请重试', 'error');
    isGenerating = false;
    return false;
  }
}

// 构建代理商页面的payload
function buildAgentPayload(settings = {}) {
  const attribution = settings.attribution || 'CHARGE_TIME';
  const timeUnit = settings.timeUnit || 'HOUR';
  const period = settings.period || 'yesterday';
  
  // 使用用户选择的日期范围
  let startDate, endDate;
  if (settings.startDate && settings.endDate) {
    // 使用用户选择的日期
    startDate = settings.startDate;
    endDate = settings.endDate;
  } else {
    // 回退到默认逻辑
    if (timeUnit === 'HOUR') {
      startDate = getYesterdayDate();
      endDate = getYesterdayDate();
    } else if (timeUnit === 'DAY') {
      startDate = getYesterdayDate();
      endDate = getYesterdayDate();
    }
  }
  
  return {
    principalIdList: [],
    marketTargetCodeList: [],
    conversionTypeCodeList: [
      "formatCost",
      "impression", 
      "formatCPM",
      "click",
      "clickRate",
      "formatCPC",
      "conversionResult",
      "formatCVR",
      "averageConversionCostFormat"
    ],
    conversionTimeJoinRule: settings.conversionTimeJoinRule || attribution,
    groupField: ["principalName"],
    sortField: "formatCost",
    sortOrder: "desc",
    firstStartDt: startDate,
    firstEndDt: endDate,
    searchType: settings.searchType || 2,
    // 添加时间戳避免重复任务检测
    timestamp: Date.now(),
    source: "adops-helper-extension",
    // 添加用户选择的参数到请求中
    userSettings: {
      attribution: attribution,
      timeUnit: timeUnit,
      period: period,
      startDate: startDate,
      endDate: endDate,
      conversionTimeJoinRule: settings.conversionTimeJoinRule,
      searchType: settings.searchType
    }
  };
}

// 构建数据概览页面的payload
function buildDataOverviewPayload(settings = {}) {
  const attribution = settings.attribution || 'CHARGE_TIME';
  const timeUnit = settings.timeUnit || 'HOUR';
  const period = settings.period || 'yesterday';
  
  // 使用用户选择的日期范围
  let startDate, endDate;
  if (settings.startDate && settings.endDate) {
    // 使用用户选择的日期
    startDate = settings.startDate;
    endDate = settings.endDate;
  } else {
    // 回退到默认逻辑
    if (timeUnit === 'HOUR') {
      startDate = getYesterdayDate();
      endDate = getYesterdayDate();
    } else if (timeUnit === 'DAY') {
      startDate = getYesterdayDate();
      endDate = getYesterdayDate();
    }
  }
  
  // 动态获取principalId
  const principalId = getPrincipalId();
  
  return {
    principalId: principalId,
    conversionTimeJoinRule: settings.conversionTimeJoinRule || attribution,
    conversionTypeCodeList: "formatCost, impression, formatCPM, click, clickRate, formatCPC, conversionResult, formatCVR, averageConversionCostFormat, ALIBABA_USER_INQUIRY, ALIBABA_DOUBLE_CLICK",
    endDt: endDate,
    searchType: settings.searchType || (timeUnit === 'HOUR' ? 1 : 2), // 根据用户选择的时间单位设置
    startDt: startDate,
    // 添加时间戳避免重复任务检测
    timestamp: Date.now(),
    source: "adops-helper-extension"
  };
}

// 尝试直接发送请求
async function tryDirectRequest(settings = {}) {
  try {
    // 根据当前页面URL选择不同的API端点
    const currentUrl = window.location.href;
    let reportUrl, payload;
    
    if (currentUrl.includes('adops.alipay.com/report/agent/')) {
      // 代理商页面 - 使用原有逻辑
      reportUrl = 'https://admgr-api.alipay.com/ad/portal/report/agent/asyncDownloadReportData.json';
      payload = buildAgentPayload(settings);
    } else if (currentUrl.includes('adops.alipay.com/report/data-overview')) {
      // 数据概览页面 - 使用新的API和payload格式
      reportUrl = 'https://admgr-api.alipay.com/ad/portal/report/index/asyncDownloadMarketTargetDetailReportData.json';
      payload = buildDataOverviewPayload(settings);
    } else {
      throw new Error('不支持的页面类型');
    }
    
    console.log('使用API端点:', reportUrl);
    console.log('请求payload:', payload);
    
    console.log('发送报告生成请求:', payload);
    
    // 发送请求 - 添加必要的认证信息
    const response = await fetch(reportUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Referer': window.location.href,
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      credentials: 'include', // 包含cookies
      body: JSON.stringify(payload)
    });
    
    const result = await response.json();
    console.log('报告生成响应:', result);
    
                if (result.success) {
                  const taskId = result.result?.id;
                  const taskName = result.result?.taskName;
                  const status = result.result?.status;
                  
                  console.log('报告生成成功!');
                  console.log('任务ID:', taskId);
                  console.log('任务名称:', taskName);
                  console.log('状态:', status);
                  
                  // 保存任务信息到本地存储
                  if (taskId && taskName) {
                    const taskInfo = {
                      taskId: taskId,
                      taskName: taskName,
                      status: status,
                      createTime: new Date().toISOString(),
                      downloadUrl: null // 稍后从下载中心获取
                    };
                    
                    // 保存到chrome.storage
                    chrome.storage.local.set({ 
                      lastTaskInfo: taskInfo 
                    }, () => {
                      console.log('任务信息已保存:', taskInfo);
                    });
                  }
                  
                  showNotification(`报告生成成功！\n任务: ${taskName}\n状态: ${status}`, 'success');
                  
                  return { success: true, message: '报告生成成功！', taskId: taskId, taskName: taskName };
                } else {
                  console.log('报告生成失败:', result.msg);
                  
                  // 检查是否是重复任务错误
                  if (result.code === 1 && result.msg && result.msg.includes('已经创建过相同任务')) {
                    console.log('检测到重复任务错误');
                    showNotification('已经创建过相同任务，可移步任务中心下载', 'warning');
                    return { success: false, message: '已经创建过相同任务，可移步任务中心下载', isDuplicateTask: true };
                  }
                  
                  // 其他错误
                  const errorMessage = result.msg || '未知错误';
                  showNotification(errorMessage, 'error');
                  
                  return { success: false, message: errorMessage };
                }
    
  } catch (error) {
    console.error('直接请求失败:', error);
    return { success: false };
  }
}


// 获取昨天的日期 (YYYYMMDD格式)
function getYesterdayDate() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  const year = yesterday.getFullYear();
  const month = String(yesterday.getMonth() + 1).padStart(2, '0');
  const day = String(yesterday.getDate()).padStart(2, '0');
  
  return `${year}${month}${day}`;
}

// 动态获取principalId
function getPrincipalId() {
  try {
    // 方法1: 从页面的全局变量中获取
    if (window.principalId) {
      console.log('从window.principalId获取:', window.principalId);
      return window.principalId;
    }
    
    // 方法2: 从页面的数据属性中获取
    const dataElements = document.querySelectorAll('[data-principal-id]');
    if (dataElements.length > 0) {
      const principalId = dataElements[0].getAttribute('data-principal-id');
      if (principalId) {
        console.log('从data-principal-id获取:', principalId);
        return parseInt(principalId);
      }
    }
    
    // 方法3: 从页面的script标签中解析
    const scripts = document.querySelectorAll('script');
    for (let script of scripts) {
      const content = script.textContent || script.innerHTML;
      const match = content.match(/principalId["\s]*[:=]["\s]*(\d+)/);
      if (match) {
        console.log('从script中解析获取:', match[1]);
        return parseInt(match[1]);
      }
    }
    
    // 方法4: 从localStorage中获取
    const storedPrincipalId = localStorage.getItem('principalId');
    if (storedPrincipalId) {
      console.log('从localStorage获取:', storedPrincipalId);
      return parseInt(storedPrincipalId);
    }
    
    // 方法5: 从sessionStorage中获取
    const sessionPrincipalId = sessionStorage.getItem('principalId');
    if (sessionPrincipalId) {
      console.log('从sessionStorage获取:', sessionPrincipalId);
      return parseInt(sessionPrincipalId);
    }
    
    // 方法6: 从页面的隐藏input中获取
    const hiddenInputs = document.querySelectorAll('input[type="hidden"][name*="principal"], input[type="hidden"][id*="principal"]');
    for (let input of hiddenInputs) {
      if (input.value && !isNaN(input.value)) {
        console.log('从隐藏input获取:', input.value);
        return parseInt(input.value);
      }
    }
    
    console.warn('无法获取principalId，使用默认值');
    return 1257011270; // 回退到默认值
    
  } catch (error) {
    console.error('获取principalId时出错:', error);
    return 1257011270; // 出错时使用默认值
  }
}

