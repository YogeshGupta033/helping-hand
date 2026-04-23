import mongoose from "mongoose";

export async function GET() {
  // Only allow in development
  if (process.env.NODE_ENV !== 'development') {
    return new Response(JSON.stringify({ error: 'Not found' }), { 
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    return Response.json({ message: "MongoDB Connected ✅" });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Internal Server Error" },
      { status: error.status || 500 }
    );
  }
}