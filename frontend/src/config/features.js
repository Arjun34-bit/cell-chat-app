export const FEATURES = {
  activity: "partial", chat: "available", teams: "comingSoon",
  calendar: "comingSoon", files: "comingSoon", saved: "comingSoon",
  settings: "partial", calls: "disabled", threads: "comingSoon", attachments: "disabled",
};

export const featureLabel = (status) => ({ available: "Available", partial: "Partially available", comingSoon: "Coming soon", disabled: "Unavailable" }[status] || "Coming soon");
