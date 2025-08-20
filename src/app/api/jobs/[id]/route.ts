import connectionToDatabase from "@/lib/mongodb";
import Job from "@/models/Job";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    await connectionToDatabase();
    const job = await Job.findById(params.id);
    return Response.json(job);
  } catch (error) {
    console.error("❌ GET /api/jobs/[id] error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    await connectionToDatabase();
    await Job.findByIdAndDelete(params.id);
    return new Response("Job deleted", { status: 200 });
  } catch (error) {
    console.error("❌ DELETE /api/jobs/[id] error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
