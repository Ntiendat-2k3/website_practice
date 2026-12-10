import type { ProblemDraft, ProblemHintInput, ProblemHintResult } from '@starter/shared';

function normalizeCodeLines(code: string): string {
  return code
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*$/, '').trim())
    .filter(Boolean)
    .join('\n');
}

function isStarterOrEmpty(code: string, starterCode: string): boolean {
  const clean = normalizeCodeLines(code);
  if (!clean) return true;
  if (clean === normalizeCodeLines(starterCode)) return true;
  const lines = clean.split('\n');
  return lines.every((line) => line.startsWith('def ') || line === 'pass');
}

function sameNumbersReversed(actual: string, expected: string): boolean {
  const numsA = actual.match(/-?\d+(?:\.\d+)?/g);
  const numsB = expected.match(/-?\d+(?:\.\d+)?/g);
  if (!numsA || !numsB || numsA.length < 2 || numsA.length !== numsB.length) return false;
  return numsA.join(',') === [...numsB].reverse().join(',');
}

/**
 * Phân tích mã nguồn Python, thông báo lỗi và đầu ra lệch của học sinh để đưa ra
 * gợi ý sửa lỗi từng bước phù hợp chương trình Tin học 11 (không tiết lộ đáp án mẫu).
 */
export function analyzeProblemHint(draft: ProblemDraft, input: ProblemHintInput): ProblemHintResult {
  const code = input.code ?? '';
  const errorText = (input.errorMessage ?? '').trim();
  const actual = (input.actualOutput ?? '').trim();
  const expected = (input.expectedOutput ?? '').trim();
  const rules = new Set(draft.codeRules ?? []);

  if (
    errorText.includes('Vi phạm quy định')
    || (rules.has('no_sort') && /\b(sorted\s*\(|\.sort\s*\()/.test(code))
    || (rules.has('no_break') && /\bbreak\b/.test(code))
    || (rules.has('no_index') && /\.index\s*\(/.test(code))
  ) {
    const hints: string[] = [];
    if (rules.has('no_sort') || errorText.includes('sort')) {
      hints.push('Bài toán yêu cầu tự cài đặt thuật toán sắp xếp bằng vòng lặp lồng nhau và phép đổi chỗ `a, b = b, a` thay vì dùng `sorted()` hoặc `.sort()`.');
    }
    if (rules.has('no_break') || errorText.includes('break')) {
      hints.push('Thay cho `break`, hãy dùng biến cờ boolean (ví dụ `co_doi_cho = True` hoặc `vi_tri == -1`) trong điều kiện `while` hoặc `if`.');
    }
    if (rules.has('no_index') || errorText.includes('.index')) {
      hints.push('Duyệt mảng bằng `for i in range(len(ds)):` để kiểm tra `ds[i] == x` và lưu `i + 1` thay vì gọi `.index()`.');
    }
    if (rules.has('require_def') || errorText.includes('def')) {
      hints.push('Đặt phần xử lý vào trong hàm `def ...` và dùng `return` trả về kết quả cuối cùng.');
    }
    return {
      summary: 'Mã nguồn đang dùng cú pháp nằm ngoài quy định của bài.',
      hints,
      diagnosticType: 'ast_rule',
    };
  }

  if (
    errorText.includes('Lỗi cú pháp')
    || errorText.includes('SyntaxError')
    || errorText.includes('IndentationError')
  ) {
    const hints = [
      'Kiểm tra dấu hai chấm `:` ở cuối các dòng `def`, `for`, `while`, `if`, `elif`, `else`.',
      'Đảm bảo các dòng cùng khối lệnh thụt lề đồng nhất (thường là 4 dấu cách cho mỗi cấp).',
      'Kiểm tra cặp dấu ngoặc `()`, `[]` đã đóng mở đủ và phân biệt phép gán `=` với phép so sánh `==`.',
    ];
    return {
      summary: `Phát hiện lỗi cú pháp Python (${errorText}).`,
      hints,
      diagnosticType: 'syntax',
    };
  }

  if (errorText) {
    const hints: string[] = [];
    if (errorText.includes('IndexError')) {
      hints.push('Chỉ số vượt quá độ dài danh sách. Khi truy cập `kq[j + 1]`, vòng lặp trong chỉ nên chạy tới `range(n - 1 - i)` hoặc `range(len(kq) - 1)`.');
      hints.push('Kiểm tra thêm trường hợp danh sách đầu vào rỗng `[]` hoặc chỉ có 1 phần tử trước khi truy cập `kq[0]`.');
    } else if (errorText.includes('NameError')) {
      hints.push('Có tên biến hoặc tên hàm chưa được khai báo trước khi sử dụng (chú ý chữ hoa/thường và đúng tên tham số của hàm).');
    } else if (errorText.includes('TypeError')) {
      hints.push('Kiểu dữ liệu không khớp khi thực hiện phép toán hoặc chỉ số (ví dụ đang cộng chuỗi với số hoặc gọi `len()` lên một số nguyên).');
    } else if (errorText.includes('quá thời gian')) {
      hints.push('Vòng lặp `while` có thể chưa cập nhật biến điều kiện khiến chương trình chạy vô hạn.');
    } else {
      hints.push(`Lỗi khi chạy: ${errorText}. Hãy dùng "Chạy thử" với một vài ` + '`print(...)` để theo dõi giá trị biến qua từng bước.');
    }
    if (draft.judgeMode === 'function') {
      hints.push('Đảm bảo giữ đúng tên hàm và số lượng tham số theo đề bài yêu cầu.');
    }
    return {
      summary: 'Chương trình gặp lỗi trong quá trình chạy.',
      hints,
      diagnosticType: 'runtime',
    };
  }

  if (isStarterOrEmpty(code, draft.starterCode)) {
    const hints: string[] = [];
    if (draft.judgeMode === 'function') {
      hints.push('Bước 1: Tạo bản sao danh sách `kq = ds.copy()` để không làm thay đổi dữ liệu gốc khi cần.');
      hints.push('Bước 2: Xác định vòng lặp ngoài và điều kiện so sánh giữa hai phần tử (tăng dần dùng `>`, giảm dần dùng `<`).');
      hints.push('Bước 3: Kết thúc hàm bằng lệnh `return ...` đúng kiểu dữ liệu (danh sách hoặc bộ giá trị) mà đề bài yêu cầu.');
    } else {
      hints.push('Bước 1: Đọc dữ liệu đầu vào bằng `input()` (chuyển sang số nguyên bằng `int(...)` hoặc tách mảng bằng `list(map(int, input().split()))`).');
      hints.push('Bước 2: Xử lý thuật toán trên mảng và dùng `print(...)` để in đúng định dạng mong đợi.');
    }
    return {
      summary: `Gợi ý cách tiếp cận cho bài "${draft.title}" (Chủ đề: ${draft.topic}).`,
      hints,
      diagnosticType: 'starter',
    };
  }

  const logicHints: string[] = [];
  if (draft.judgeMode === 'function' && (!/\breturn\b/.test(code) || actual === 'None' || actual === '')) {
    logicHints.push('Hàm đang trả về `None` — hãy kiểm tra xem bạn đã có lệnh `return kq` ở cuối hàm chưa (trong chế độ gọi hàm, `print` không thay thế cho `return`).');
  }
  if (actual && expected && sameNumbersReversed(actual, expected)) {
    logicHints.push('Thứ tự các phần tử đang bị ngược với đáp án — kiểm tra lại dấu so sánh (`>` hay `<`) trong điều kiện hoán đổi.');
  }
  if (expected.startsWith('(') && actual.startsWith('[')) {
    logicHints.push('Đáp án yêu cầu trả về một tuple `(danh_sach, gia_tri)` nhưng hàm đang trả về một list `[...]`.');
  }
  if (draft.topic.toLowerCase().includes('sắp xếp') && code.includes('ds') && !code.includes('.copy()') && !code.includes('[:]')) {
    logicHints.push('Lưu ý không sửa trực tiếp danh sách tham số đầu vào khi đề bài yêu cầu giữ nguyên mảng gốc; hãy sao chép trước bằng `.copy()`.');
  }
  if (logicHints.length === 0) {
    logicHints.push('Thử bấm "Chạy thử" và thêm `print(...)` bên trong vòng lặp để kiểm tra giá trị danh sách sau mỗi lượt chạy.');
    logicHints.push('Kiểm tra các trường hợp biên: danh sách rỗng `[]`, danh sách có 1 phần tử, hoặc có các giá trị bằng nhau.');
  }

  return {
    summary: 'Code đã chạy không lỗi nhưng đầu ra chưa khớp hoàn toàn với kết quả mong đợi.',
    hints: logicHints,
    diagnosticType: 'logic',
  };
}
