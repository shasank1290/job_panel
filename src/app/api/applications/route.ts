import { NextResponse } from "next/server";
import connectionToDatabase from "@/lib/mongodb";
import Application from "@/models/Application";

export async function POST(req: Request) {
  try {
    await connectionToDatabase();
    const body = await req.json();

    const newApp = await Application.create(body);

    return NextResponse.json(newApp, { status: 201 });
  } catch (error: any) {
    console.error("Application save error:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 }
    );
  }
}
