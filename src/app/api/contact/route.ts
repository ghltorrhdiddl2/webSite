// ─────────────────────────────────────────────
// 백엔드(API) : 문의 폼 접수
// 화면(ContactForm) → 이 파일(백엔드) → DB 순서로 데이터가 흐릅니다.
// ─────────────────────────────────────────────

type ContactBody = {
  name?: string;
  organization?: string;
  email?: string;
  phone?: string;
  message?: string;
};

export async function POST(request: Request) {
  let body: ContactBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const name = body.name?.trim();
  const email = body.email?.trim();
  const message = body.message?.trim();

  if (!name || !email || !message) {
    return Response.json({ error: "이름, 이메일, 문의 내용을 입력해 주세요." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "이메일 형식을 확인해 주세요." }, { status: 400 });
  }

  // TODO(다음 단계): 여기에서 DB에 저장합니다. 예) Supabase
  //   const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  //   await supabase.from("inquiries").insert({ name, email, message, ... })
  // 지금은 DB가 없으므로 서버 로그에만 남깁니다.
  console.log("[문의 접수]", { name, organization: body.organization });

  return Response.json({ ok: true });
}
