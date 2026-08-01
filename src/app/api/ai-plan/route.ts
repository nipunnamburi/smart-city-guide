import { NextRequest, NextResponse } from 'next/server';
import { mockPlaces } from '@/lib/mockData';

export async function POST(req: NextRequest) {
  try {
    const { setting, startHour } = await req.json();

    // Filter places based on setting (indoor/outdoor)
    const filteredPlaces = mockPlaces.filter(p => p.setting === setting || !setting);
    
    // Sort by AQI to build an optimized low-pollution route
    const optimized = [...filteredPlaces].sort((a, b) => a.aqi - b.aqi);

    const steps = optimized.slice(0, 3).map((place, index) => {
      const hour = parseInt(startHour || '9') + index * 2;
      const hourStr = `${hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`;
      return {
        placeId: place.id,
        timeSlot: hourStr,
        activity: `Explore ${place.name} - low pollution slot.`
      };
    });

    const totalAqi = optimized.slice(0, 3).reduce((sum, p) => sum + p.aqi, 0);

    return NextResponse.json({
      steps,
      totalAqi,
      co2Saved: 4.8
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
