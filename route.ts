export async function GET() {
  const flightIata = "AA100";

  const response = await fetch(
    `https://api.aviationstack.com/v1/flights?access_key=${process.env.AVIATIONSTACK_API_KEY}&flight_iata=${flightIata}`
  );

  const json = await response.json();
  const flight = json.data?.[0];

  if (!flight) {
    return Response.json(
      { error: "Flight not found" },
      { status: 404 }
    );
  }

  const departureDelay = flight.departure?.delay || 0;
  const arrivalDelay = flight.arrival?.delay || 0;

  const delay = Math.max(
    departureDelay,
    arrivalDelay
  );

  if (delay > 0) {
    await fetch(process.env.SLACK_WEBHOOK_URL!, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: `✈️ Flight ${flight.flight.iata} is delayed by ${delay} minutes (${flight.flight_status})`,
      }),
    });
  }

  return Response.json({
    flight: flight.flight.iata,
    status: flight.flight_status,
    delay,
  });
}
