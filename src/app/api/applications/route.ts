import { NextResponse } from "next/server";
import connectionToDatabase from "@/lib/mongodb";
import Application from "@/models/Application";

export async function POST(req: Request) {
  try {
    await connectionToDatabase();
    const body = await req.json();

    // 1️⃣ Save in MongoDB
    const newApp = await Application.create(body);

    // 2️⃣ Send to Google Sheets (Job Portal Leads tab)
    try {
      await fetch(
        "https://script.google.com/macros/s/AKfycbwnOfSskg3Vtyp-rbBEPOCj-lQrBeh2aU4fv1hgQtZ6RjYtHm1FWddPUOxtyiqayBTfMw/exec",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: body.firstName,
            lastName: body.lastName,
            email: body.email,
            phone: body.phone,
            jobId: body.jobId,
            timestamp: new Date().toISOString(),
          }),
        }
      );
    } catch (sheetError) {
      console.error("⚠️ Failed to send data to Google Sheets:", sheetError);
    }

    return NextResponse.json(newApp, { status: 201 });
  } catch (error: any) {
    console.error("Application save error:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 }
    );
  }
}
