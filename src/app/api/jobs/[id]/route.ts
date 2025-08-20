import { NextResponse } from "next/server";
import connectionToDatabase from "@/lib/mongodb";
import Job from "@/models/Job";

// Get a single job
export async function GET(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    await connectionToDatabase();
    const job = await Job.findById(context.params.id);

    if (!job) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(job, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching job:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Update a job
export async function PUT(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    await connectionToDatabase();
    const body = await req.json();

    const updatedJob = await Job.findByIdAndUpdate(
      context.params.id,
      body,
      { new: true }
    );

    if (!updatedJob) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, job: updatedJob }, { status: 200 });
  } catch (error: any) {
    console.error("Error updating job:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Delete a job
export async function DELETE(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    await connectionToDatabase();
    const deletedJob = await Job.findByIdAndDelete(context.params.id);

    if (!deletedJob) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, job: deletedJob }, { status: 200 });
  } catch (error: any) {
    console.error("Error deleting job:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
