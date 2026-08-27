import { BusArrivalInfo, LoadStatus, BusType } from '../types';

export interface LTABusArrivalResponse {
  'odata.metadata'?: string;
  BusStopCode: string;
  Services: Array<{
    ServiceNo: string;
    Operator: string;
    NextBus?: {
      OriginCode?: string;
      DestinationCode?: string;
      EstimatedArrival?: string;
      Latitude?: string;
      Longitude?: string;
      VisitNumber?: string;
      Load?: string;
      Feature?: string;
      Type?: string;
    };
    NextBus2?: {
      OriginCode?: string;
      DestinationCode?: string;
      EstimatedArrival?: string;
      Latitude?: string;
      Longitude?: string;
      VisitNumber?: string;
      Load?: string;
      Feature?: string;
      Type?: string;
    };
    NextBus3?: {
      OriginCode?: string;
      DestinationCode?: string;
      EstimatedArrival?: string;
      Latitude?: string;
      Longitude?: string;
      VisitNumber?: string;
      Load?: string;
      Feature?: string;
      Type?: string;
    };
  }>;
}

function parseLoadStatus(load?: string): LoadStatus {
  switch (load) {
    case 'SEA':
      return 'SEATS_AVAILABLE';
    case 'SDA':
      return 'STANDING_AVAILABLE';
    case 'LSD':
      return 'LIMITED_STANDING';
    default:
      return 'SEATS_AVAILABLE';
  }
}

function parseBusType(type?: string): BusType {
  if (type === 'DD') return 'DD';
  if (type === 'BD') return 'BD';
  return 'SD';
}

function parseArrivalMinutes(estimatedArrival?: string): { minutes: number; exactTimestamp: string } {
  if (!estimatedArrival) {
    return { minutes: -1, exactTimestamp: '--:--' };
  }

  const arrivalDate = new Date(estimatedArrival);
  if (isNaN(arrivalDate.getTime())) {
    return { minutes: -1, exactTimestamp: '--:--' };
  }

  const now = new Date();
  const diffMs = arrivalDate.getTime() - now.getTime();
  const diffMinutes = Math.max(0, Math.round(diffMs / 60000));
  
  const hours = String(arrivalDate.getHours()).padStart(2, '0');
  const mins = String(arrivalDate.getMinutes()).padStart(2, '0');

  return {
    minutes: diffMinutes,
    exactTimestamp: `${hours}:${mins}`,
  };
}

export function parseLTAArrival(rawBus?: {
  EstimatedArrival?: string;
  Load?: string;
  Feature?: string;
  Type?: string;
}): BusArrivalInfo | null {
  if (!rawBus || !rawBus.EstimatedArrival) return null;

  const { minutes, exactTimestamp } = parseArrivalMinutes(rawBus.EstimatedArrival);

  return {
    estimatedArrivalMinutes: minutes,
    load: parseLoadStatus(rawBus.Load),
    isWheelchairAccessible: rawBus.Feature === 'WAB',
    busType: parseBusType(rawBus.Type),
    exactTimestamp,
  };
}

export async function fetchLTABusArrival(
  busStopCode: string,
  serviceNo?: string
): Promise<LTABusArrivalResponse | null> {
  try {
    let url = `/api/bus-arrival?BusStopCode=${encodeURIComponent(busStopCode)}`;
    if (serviceNo) {
      url += `&ServiceNo=${encodeURIComponent(serviceNo)}`;
    }

    const res = await fetch(url);
    if (!res.ok) {
      return null;
    }

    const data: LTABusArrivalResponse = await res.json();
    return data;
  } catch (error) {
    console.warn('LTA Bus arrival fetch failed or offline:', error);
    return null;
  }
}
