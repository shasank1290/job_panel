import { NextResponse } from "next/server";
import connectionToDatabase from "@/lib/mongodb";
import Job from "@/models/Job";

export async function POST(req: Request) {
  try {
    await connectionToDatabase();
    const body = await req.json();

    // extra backend validation
    if (!body.title || !body.location) {
      return NextResponse.json(
        { success: false, message: "Title and Location are required" },
        { status: 400 }
      );
    }

    const job = await Job.create(body);

    return NextResponse.json({ success: true, job }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating job:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectionToDatabase();
    const jobs = await Job.find({});
    return NextResponse.json(jobs, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
