// 色彩工具函数测试

// 测试色彩转换函数
function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return `#${Math.round(f(0) * 255).toString(16).padStart(2, '0')}${Math.round(f(8) * 255).toString(16).padStart(2, '0')}${Math.round(f(4) * 255).toString(16).padStart(2, '0')}`;
}

// 测试色彩推荐算法
function generateRecommendedColor(baseColor) {
  const hsl = hexToHsl(baseColor);
  const complementaryHue = (hsl.h + 180) % 360;
  return hslToHex(complementaryHue, hsl.s, hsl.l);
}

// 测试用例
const testCases = [
  {
    name: '红色的互补色应该是青色',
    baseColor: '#FF0000',
    expectedHue: 180 // 青色的色相
  },
  {
    name: '蓝色的互补色应该是黄色',
    baseColor: '#0000FF',
    expectedHue: 60 // 黄色的色相
  },
  {
    name: '绿色的互补色应该是洋红色',
    baseColor: '#00FF00',
    expectedHue: 300 // 洋红色的色相
  }
];

// 运行测试
console.log('开始测试色彩推荐算法...');

testCases.forEach((testCase, index) => {
  const result = generateRecommendedColor(testCase.baseColor);
  const resultHsl = hexToHsl(result);
  const hueDifference = Math.abs(resultHsl.h - testCase.expectedHue);
  const isPass = hueDifference < 5; // 允许5度的误差
  
  console.log(`测试 ${index + 1}: ${testCase.name}`);
  console.log(`基础颜色: ${testCase.baseColor}`);
  console.log(`推荐颜色: ${result}`);
  console.log(`预期色相: ${testCase.expectedHue}, 实际色相: ${resultHsl.h}`);
  console.log(`结果: ${isPass ? '通过' : '失败'}`);
  console.log('---');
});

// 测试色彩轮生成函数（在Node.js环境中跳过，因为没有document对象）
function testColorWheelGeneration() {
  console.log('测试色彩轮生成...');
  console.log('在Node.js环境中跳过，需要在浏览器环境中测试');
}

// 运行色彩轮测试
testColorWheelGeneration();

console.log('测试完成!');