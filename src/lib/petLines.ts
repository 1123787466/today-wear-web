import type { WeatherSnapshot } from "./weather";

export function pickPetLine(opts: {
  hour: number;
  garmentCount: number;
  weather: WeatherSnapshot | null;
  petName: string;
  petType: string;
}): string {
  const { hour, garmentCount, weather, petName, petType } = opts;
  const name = petName.trim() || "小伙伴";

  const petSounds = {
    "小猫": "喵~",
    "小狗": "汪！",
    "小兔子": "蹦蹦~",
    "大熊猫": "滚滚～"
  };

  const sound = petSounds[petType as keyof typeof petSounds] || "";

  if (garmentCount === 0) {
    const lines = [
      `${name}${sound}：衣橱空空的，添一件再搭配吧～`,
      `${name}${sound}：没有衣服怎么搭配呢？快去添加吧！`,
      `${name}${sound}：衣橱里什么都没有，我们一起填满它吧～`
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  if (weather && weather.temperatureC < 8) {
    const lines = [
      `${name}${sound}：今天有点冷，穿暖和一点哦。`,
      `${name}${sound}：外面好冷呀，要记得保暖～`,
      `${name}${sound}：天气转凉了，选件厚衣服吧！`
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  if (weather && weather.temperatureC > 28) {
    const lines = [
      `${name}${sound}：好热呀，选透气轻薄的衣服吧。`,
      `${name}${sound}：今天温度好高，穿凉快一点～`,
      `${name}${sound}：炎热的天气，记得防暑降温哦！`
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  if (hour < 11) {
    const lines = [
      `${name}${sound}：早安，今天也要温柔对自己。`,
      `${name}${sound}：早上好！今天想穿什么风格呢？`,
      `${name}${sound}：新的一天开始啦，选套漂亮的衣服吧～`
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  if (hour < 14) {
    const lines = [
      `${name}${sound}：中午啦，记得喝水～`,
      `${name}${sound}：午饭时间到，吃完再继续搭配吧！`,
      `${name}${sound}：中午休息一下，下午更有精神选衣服～`
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  if (hour < 18) {
    const lines = [
      `${name}${sound}：下午好，出门看看天气再选衣～`,
      `${name}${sound}：下午的阳光真好，选件适合的衣服吧！`,
      `${name}${sound}：要出门吗？看看天气再决定穿什么～`
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  const lines = [
    `${name}${sound}：晚安前也可以想好明天穿什么呀。`,
    `${name}${sound}：早点休息，明天又是美好的一天～`,
    `${name}${sound}：睡前想想明天穿什么，醒来更有动力！`
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}
