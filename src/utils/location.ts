export const SCHOOL_LOCATION = {
  latitude: 15.065682, // TODO: แก้ไขเป็นละติจูดจริงของโรงเรียน
  longitude: 103.388742, // TODO: แก้ไขเป็นลองจิจูดจริงของโรงเรียน
};

// รัศมีที่อนุญาตให้ลงเวลาได้ (เมตร)
export const ALLOWED_RADIUS = 500;

// คำนวณระยะทางระหว่าง 2 พิกัด (ใช้ Haversine formula) (คืนค่าเป็นเมตร)
export function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // รัศมีของโลก (เมตร)
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export function getCurrentLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('เบราว์เซอร์ของคุณไม่รองรับการระบุตำแหน่ง (GPS)'));
    } else {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      });
    }
  });
}
