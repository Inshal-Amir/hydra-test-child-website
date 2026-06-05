export function mockOverview(from: string, to: string) {
  return {
    from,
    to,
    totalVisitors: 2847,
    uniqueVisitors: 1923,
    pageViews: 6234,
    averageSessionDurationSec: 142,
    bounceRate: 0.42,
    topPages: [
      { path: "/blog/welcome-to-our-blog", views: 1234 },
      { path: "/", views: 891 },
      { path: "/blog/forex-strategies", views: 567 },
    ],
  }
}

export function mockPostStats(postId: string) {
  return {
    postId,
    views: Math.floor(Math.random() * 1000) + 100,
    uniqueViews: Math.floor(Math.random() * 500) + 50,
    averageReadTimeSec: 187,
    shares: 23,
    comments: 5,
    newsletterSignups: 12,
  }
}

export function mockTrafficSources() {
  return [
    { source: "google", visitors: 1456, percentage: 0.51 },
    { source: "direct", visitors: 712, percentage: 0.25 },
    { source: "twitter", visitors: 428, percentage: 0.15 },
    { source: "facebook", visitors: 251, percentage: 0.09 },
  ]
}

export function mockKeywords() {
  return [
    { keyword: "best forex broker uk", position: 3, url: "/blog/best-forex-brokers", searchVolume: 8100, trend: "up" as const },
    { keyword: "fca regulated brokers", position: 7, url: "/blog/fca-brokers", searchVolume: 2900, trend: "stable" as const },
    { keyword: "spread comparison forex", position: 12, url: "/blog/spread-guide", searchVolume: 1300, trend: "down" as const },
  ]
}
