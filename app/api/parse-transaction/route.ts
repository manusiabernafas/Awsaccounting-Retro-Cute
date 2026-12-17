import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { CHART_OF_ACCOUNTS, formatTodayISO } from '@/lib/accounting-data';

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { prompt?: string };
    const prompt = body.prompt?.trim();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Deskripsi transaksi wajib diisi.' },
        { status: 400 }
      );
    }

    if (!ai) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY belum dikonfigurasi pada server.' },
        { status: 503 }
      );
    }

    const coaList = CHART_OF_ACCOUNTS.map(
      (a) => `${a.code} (${a.name} - ${a.type}, saldo normal ${a.normalBalance})`
    ).join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction: `Kamu adalah asisten akuntansi double-entry profesional Indonesia untuk ERP Awsaccounting.
Tugasmu mengubah kalimat transaksi bisnis berbahasa Indonesia menjadi draf jurnal akuntansi double-entry yang seimbang (Total Debit === Total Kredit).
Gunakan HANYA kode akun yang tersedia berikut:
${coaList}

Aturan:
1. Tanggal default jika tidak disebutkan adalah ${formatTodayISO()}.
2. Pastikan minimal ada 2 baris (minimal 1 Debit, 1 Kredit) dengan jumlah total Debit == total Kredit.
3. Buat deskripsi singkat, formal, dan jelas dalam bahasa Indonesia.
4. Buat reasoning 1 kalimat menjelaskan mengapa akun tersebut dipilih.`,
      input: `Buat draf jurnal akuntansi untuk transaksi berikut: "${prompt}"`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            date: { type: 'string', description: 'Tanggal format YYYY-MM-DD' },
            description: { type: 'string', description: 'Deskripsi formal transaksi' },
            reference: { type: 'string', description: 'Kode referensi seperti AI-101' },
            reasoning: { type: 'string', description: 'Penjelasan singkat pencatatan akun' },
            lines: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  accountCode: { type: 'string' },
                  debit: { type: 'number' },
                  credit: { type: 'number' },
                },
                required: ['accountCode', 'debit', 'credit'],
              },
            },
          },
          required: ['date', 'description', 'reference', 'reasoning', 'lines'],
        },
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      return NextResponse.json(
        { error: 'Respons AI kosong.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(jsonText);
    return NextResponse.json({ draft: { ...parsed, mode: 'ai' } });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Gagal memproses transaksi dengan AI.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
