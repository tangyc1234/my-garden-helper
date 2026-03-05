/**
 * 我的花园世界 - 自动化工具
 * 功能：一键种花、一键收花
 * 运行环境：Auto.js / AutoX.js
 * 
 * 使用说明：
 * 1. 下载安装 AutoX.js APP（GitHub 搜索 AutoX）
 * 2. 开启无障碍服务权限
 * 3. 导入此脚本
 * 4. 打开"我的花园世界"小程序
 * 5. 运行脚本
 */

"auto";

// ============= 配置区域 =============
const CONFIG = {
    // 花朵成熟时间（毫秒），根据花的类型调整
    FLOWER_GROWTH_TIME: 60000,  // 1 分钟测试用，实际根据花种调整
    
    // 点击间隔（毫秒）
    CLICK_DELAY: 300,
    
    // 搜索等待时间（毫秒）
    FIND_TIMEOUT: 2000,
    
    // 颜色识别阈值（0-255）
    COLOR_THRESHOLD: 20,
    
    // 是否显示操作日志
    SHOW_LOG: true
};

// ============= 颜色配置（需要根据实际游戏调整） =============
// 使用颜色捕捉工具获取游戏中的关键颜色
const COLORS = {
    // 花圃位置颜色（示例，需要实际捕捉）
    FLOWER_PLOT: "#8B4513",
    
    // 成熟花朵颜色（示例）
    FLOWER_READY: "#FF69B4",
    
    // 种子按钮颜色
    SEED_BUTTON: "#90EE90",
    
    // 收获按钮颜色
    HARVEST_BUTTON: "#FFD700"
};

// ============= 日志函数 =============
function log(msg) {
    if (CONFIG.SHOW_LOG) {
        console.log(`[花园助手] ${msg}`);
        toast(msg);
    }
}

// ============= 延迟函数 =============
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ============= 点击函数 =============
function clickPoint(x, y) {
    if (x && y) {
        click(x, y);
        sleep(CONFIG.CLICK_DELAY);
        return true;
    }
    return false;
}

// ============= 查找并点击（文字） =============
function findAndClick(text) {
    try {
        const target = text(text).findOne(CONFIG.FIND_TIMEOUT);
        if (target) {
            target.click();
            log(`已点击：${text}`);
            sleep(CONFIG.CLICK_DELAY);
            return true;
        }
    } catch (e) {
        // 未找到
    }
    return false;
}

// ============= 查找并点击（ID） =============
function findAndClickById(id) {
    try {
        const target = id(id).findOne(CONFIG.FIND_TIMEOUT);
        if (target) {
            target.click();
            log(`已点击 ID: ${id}`);
            sleep(CONFIG.CLICK_DELAY);
            return true;
        }
    } catch (e) {
        // 未找到
    }
    return false;
}

// ============= 颜色检测 =============
function detectColor(x, y, targetColor) {
    if (!x || !y) return false;
    const color = images.captureScreen().pixel(x, y);
    return colors.isSimilar(color, targetColor, CONFIG.COLOR_THRESHOLD);
}

// ============= 区域查找颜色 =============
function findColorInRegion(targetColor, x, y, width, height) {
    const screen = images.captureScreen();
    const point = images.findColor(screen, targetColor, {
        region: [x, y, width, height],
        threshold: CONFIG.COLOR_THRESHOLD
    });
    return point;
}

// ============= 一键种花 =============
function autoPlant() {
    log("🌱 开始一键种花...");
    
    // 步骤 1: 点击种子/种植按钮
    log("寻找种子按钮...");
    
    // 尝试多种方式找到种植按钮
    let planted = false;
    
    // 方式 1: 文字匹配
    if (findAndClick("种植") || findAndClick("播种") || findAndClick("选种")) {
        planted = true;
    }
    
    // 方式 2: ID 匹配（需要抓包获取）
    if (!planted) {
        planted = findAndClickById("plant_button") || 
                  findAndClickById("seed_btn") ||
                  findAndClickById("btn_plant");
    }
    
    // 方式 3: 屏幕固定位置点击（需要手动校准）
    if (!planted) {
        log("未找到按钮，尝试固定位置点击...");
        // 这些坐标需要根据实际设备调整
        clickPoint(device.width * 0.5, device.height * 0.8);
        sleep(500);
        planted = true;
    }
    
    if (planted) {
        log("✅ 种花操作完成");
    } else {
        log("❌ 未找到种植入口");
    }
    
    return planted;
}

// ============= 一键收花 =============
function autoHarvest() {
    log("🌸 开始一键收花...");
    
    let harvested = 0;
    const maxHarvest = 50; // 最多收获 50 次，防止死循环
    
    // 方式 1: 查找成熟花朵（颜色识别）
    log("扫描成熟花朵...");
    
    for (let i = 0; i < maxHarvest; i++) {
        // 尝试点击成熟花朵
        const harvestPoint = findColorInRegion(
            COLORS.FLOWER_READY,
            0, 
            device.height * 0.3,
            device.width,
            device.height * 0.5
        );
        
        if (harvestPoint) {
            click(harvestPoint.x, harvestPoint.y);
            harvested++;
            log(`收获第 ${harvested} 朵花`);
            sleep(CONFIG.CLICK_DELAY);
        } else {
            // 没有更多成熟花朵
            break;
        }
    }
    
    // 方式 2: 文字匹配收获按钮
    if (harvested === 0) {
        log("尝试文字匹配收获...");
        while (findAndClick("收获") || findAndClick("收取") || findAndClick("收集")) {
            harvested++;
            if (harvested >= maxHarvest) break;
            sleep(CONFIG.CLICK_DELAY);
        }
    }
    
    // 方式 3: 一键收获按钮
    if (harvested === 0) {
        if (findAndClick("一键收获") || findAndClick("全部收获") || findAndClickById("harvest_all")) {
            harvested = 999; // 表示使用了一键收获
            log("使用了一键收获功能");
        }
    }
    
    if (harvested > 0) {
        log(`✅ 收获完成，共 ${harvested === 999 ? '多朵' : harvested} 朵花`);
    } else {
        log("ℹ️ 没有可收获的花朵");
    }
    
    return harvested;
}

// ============= 一键浇水 =============
function autoWater() {
    log("💧 开始一键浇水...");
    
    let watered = 0;
    const maxWater = 50;
    
    // 查找需要浇水的花朵
    for (let i = 0; i < maxWater; i++) {
        if (findAndClick("浇水") || findAndClick("洒水")) {
            watered++;
            sleep(CONFIG.CLICK_DELAY);
        } else {
            break;
        }
    }
    
    // 一键浇水
    if (watered === 0) {
        if (findAndClick("一键浇水") || findAndClick("全部浇水")) {
            watered = 999;
            log("使用了一键浇水功能");
        }
    }
    
    if (watered > 0) {
        log(`✅ 浇水完成，共 ${watered === 999 ? '多株' : watered} 株`);
    } else {
        log("ℹ️ 没有需要浇水的花朵");
    }
    
    return watered;
}

// ============= 主菜单 =============
function showMenu() {
    log("🌻 我的花园世界助手已启动");
    log("请选择操作：");
    
    const action = dialogs.select(
        "花园助手",
        ["🌱 一键种花", "💧 一键浇水", "🌸 一键收花", "⚙️ 设置", "❌ 退出"]
    );
    
    switch(action) {
        case 0:
            autoPlant();
            break;
        case 1:
            autoWater();
            break;
        case 2:
            autoHarvest();
            break;
        case 3:
            showSettings();
            break;
        case 4:
            log("再见！");
            return false;
        default:
            break;
    }
    
    return true;
}

// ============= 设置界面 =============
function showSettings() {
    dialogs.build({
        title: "设置",
        content: `当前配置：\n点击间隔：${CONFIG.CLICK_DELAY}ms\n搜索超时：${CONFIG.FIND_TIMEOUT}ms`,
        positive: "确定"
    }).show();
}

// ============= 循环模式 =============
function autoLoop() {
    log("🔄 进入自动循环模式");
    log("种花 → 等待 → 收花 → 循环");
    
    const confirm = dialogs.confirm("提示", "将进入自动循环模式，点击确定开始，30 秒后自动停止");
    
    if (confirm) {
        let count = 0;
        const maxCount = 10;
        
        while (count < maxCount) {
            count++;
            log(`第 ${count} 轮`);
            
            autoPlant();
            sleep(5000);  // 等待 5 秒
            autoHarvest();
            
            sleep(3000);  // 间隔 3 秒
        }
        
        log("✅ 自动循环完成");
    }
}

// ============= 启动 =============
function main() {
    // 请求无障碍权限
    auto.waitFor();
    
    log("🌻 我的花园世界助手");
    log("请确保已打开游戏");
    
    // 显示主菜单
    let running = true;
    while (running) {
        running = showMenu();
        sleep(500);
    }
}

// 运行
try {
    main();
} catch (e) {
    log(`❌ 错误：${e.message}`);
    console.error(e);
}
