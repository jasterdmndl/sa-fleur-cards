export function getCoupleMonogram(senderName: string, recipientName: string): string {
  const firstInitial = senderName.trim().charAt(0).toUpperCase();
  const secondInitial = recipientName.trim().charAt(0).toUpperCase();
  if (firstInitial && secondInitial) {
    return `${firstInitial} & ${secondInitial}`;
  }
  return firstInitial || secondInitial || "SA";
}
