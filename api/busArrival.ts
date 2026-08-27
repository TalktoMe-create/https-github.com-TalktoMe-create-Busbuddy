import { Request, Response } from "express";

export async function handleBusArrival(req: Request, res: Response) {
  const accountKey = process.env.LTA_ACCOUNT_KEY || process.env.ACCOUNT_KEY;

  if (!accountKey) {
    return res.status(500).json({ error: "credential not configured" });
  }

  const busStopCode = (req.query.BusStopCode || req.query.busStopCode || req.query.stopCode) as string;
  const serviceNo = (req.query.ServiceNo || req.query.serviceNo || req.query.serviceNumber) as string | undefined;

  if (!busStopCode) {
    return res.status(400).json({ error: "BusStopCode parameter is required" });
  }

  try {
    let url = `https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=${encodeURIComponent(busStopCode)}`;
    if (serviceNo) {
      url += `&ServiceNo=${encodeURIComponent(serviceNo)}`;
    }

    const apiResponse = await fetch(url, {
      method: "GET",
      headers: {
        AccountKey: accountKey,
        accept: "application/json",
      },
    });

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      return res.status(apiResponse.status).json({
        error: `LTA DataMall API responded with status ${apiResponse.status}`,
        details: errorText,
      });
    }

    const data = await apiResponse.json();
    return res.json(data);
  } catch (error: any) {
    console.error("Error fetching LTA DataMall bus arrival:", error);
    return res.status(500).json({
      error: "Failed to connect to LTA DataMall service",
      message: error?.message,
    });
  }
}
