<?php
declare(strict_types=1);

final class EvaluationRequestException extends RuntimeException
{
    private int $httpStatus;
    private string $errorCode;

    public function __construct(string $message, int $httpStatus = 422, string $errorCode = 'invalid_request')
    {
        parent::__construct($message);
        $this->httpStatus = $httpStatus;
        $this->errorCode = $errorCode;
    }

    public function httpStatus(): int
    {
        return $this->httpStatus;
    }

    public function errorCode(): string
    {
        return $this->errorCode;
    }
}

function evaluation_survey_version(): string
{
    return '2021-2026-v2';
}

function evaluation_max_payload_bytes(): int
{
    return 131072;
}

function evaluation_minimum_duration_seconds(): int
{
    return 8;
}

function evaluation_rate_limit_seconds(): int
{
    return 45;
}

function evaluation_response_directory(): string
{
    return AMJAD_STORAGE_DIR . '/evaluations/responses';
}

function evaluation_start_public_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        if (session_name() !== 'AMJADEVALUATIONSESSID') {
            throw new RuntimeException('A different session is already active.');
        }
        return;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', 'Strict');
    ini_set('session.cookie_secure', is_https_request() ? '1' : '0');
    session_name('AMJADEVALUATIONSESSID');
    session_set_cookie_params(array(
        'lifetime' => 0,
        'path' => '/',
        'secure' => is_https_request(),
        'httponly' => true,
        'samesite' => 'Strict',
    ));
    session_start();
}

function evaluation_csrf_token(): string
{
    if (empty($_SESSION['evaluation_csrf_token']) || !is_string($_SESSION['evaluation_csrf_token'])) {
        $_SESSION['evaluation_csrf_token'] = bin2hex(random_bytes(32));
    }
    if (empty($_SESSION['evaluation_started_at'])) {
        $_SESSION['evaluation_started_at'] = time();
    }
    return (string)$_SESSION['evaluation_csrf_token'];
}

function evaluation_privacy_summary(): array
{
    return array(
        'direct_identifiers_requested' => false,
        'ip_address_stored_with_response' => false,
        'user_agent_stored_with_response' => false,
        'session_id_stored_with_response' => false,
        'stored' => array('schema_version', 'response_id', 'submission_id', 'submitted_at', 'survey_version', 'answered_count', 'content_hash', 'responses', 'other_details'),
        'free_text_notice' => 'تُحفظ الإجابات الكتابية كما يرسلها المشارك؛ يُرجى عدم ذكر أسماء الأشخاص أو معلومات الاتصال.',
        'contact_details_policy' => 'تُرفض الإجابة إذا رصد النظام بريداً إلكترونياً أو رقماً هاتفياً واضحاً داخل النص الحر.',
        'retention_notice' => 'لا توجد مدة حذف تلقائي مفعلة حالياً؛ تبقى الإجابة في التخزين الخاص إلى أن يطبق المسؤول سياسة الاحتفاظ المعتمدة.',
        'hosting_notice' => 'قد يحتفظ مزود الاستضافة بسجلات وصول تقنية مستقلة وفق إعداداته؛ لا تضيف الاستمارة عنوان الشبكة أو معرّف الجلسة إلى سجل الإجابة.',
    );
}

function evaluation_question_schema(): array
{
    static $schema;
    if (is_array($schema)) {
        return $schema;
    }

    // Generated from js/evaluation-data.js (survey 2021-2026-v2). Keep both in sync.
    $schema = array(
        'q2' => array('type' => 'radio', 'options' => array('اطلاع واسع على أغلب الأعمال التي تهمني.', 'اطلاع متوسط على بعض الأعمال.', 'اطلاع محدود على عدد قليل من الأعمال.', 'لا أستطيع تحديد مستوى اطلاعي.', 'أفضل عدم الإجابة.')),
        'q3' => array('type' => 'radio', 'options' => array('منتظمة في الغالب.', 'متقطعة حسب الظروف.', 'محدودة أو نادرة.', 'لم أشارك بصورة مباشرة.', 'أفضل عدم الإجابة.')),
        'q4' => array('type' => 'radio', 'options' => array('نعم.', 'لا.', 'غير مفهومة بالنسبة إليّ.')),
        'q5' => array('type' => 'radio', 'options' => array('نعم.', 'لا.')),
        'q6' => array('type' => 'radio', 'options' => array('نعم.', 'لا.')),
        'q7' => array('type' => 'text', 'max_length' => 4000),
        'q8' => array('type' => 'radio', 'options' => array('نعم، كانت واضحة.', 'واضحة إلى حدّ ما.', 'لم تكن واضحة.', 'لا تتوفر لدي معلومات كافية.')),
        'q9' => array('type' => 'radio', 'options' => array('نعم، بتخطيط مسبق واضح.', 'أحياناً فقط.', 'غالباً دون تخطيط مسبق.', 'لا تتوفر لدي معلومات كافية.')),
        'q10' => array('type' => 'radio', 'options' => array('نعم، متابعة منتظمة.', 'متابعة جزئية أو متقطعة.', 'لم تكن هناك متابعة واضحة.', 'لا تتوفر لدي معلومات كافية.')),
        'q11' => array('type' => 'checkbox', 'max' => 3, 'options' => array('تحديد المسؤوليات وتوزيع المهام.', 'التخطيط وبرمجة الأعمال.', 'متابعة تنفيذ القرارات والمهام.', 'التنسيق بين الأفراد والفرق.', 'توثيق الأعمال والاجتماعات والقرارات.', 'لا أرى حاجة ملحة إلى تحسين جانب محدد.', 'لا تتوفر لدي معلومات كافية.', 'جانب آخر.')),
        'q12' => array('type' => 'radio', 'options' => array('نعم، واضحة.', 'واضحة إلى حدّ ما.', 'غير واضحة.', 'لا تتوفر لدي معلومات كافية.')),
        'q13' => array('type' => 'radio', 'options' => array('نعم، فرص كافية.', 'أحياناً.', 'نادراً أو لا.', 'لا تتوفر لدي معلومات كافية.')),
        'q14' => array('type' => 'radio', 'options' => array('نعم، كانت واضحة.', 'أحياناً.', 'لا، لم تكن واضحة.', 'لم أكن معنيّاً بقرارات مهمة.')),
        'q15' => array('type' => 'checkbox', 'max' => 3, 'options' => array('تلقيت رداً وتوضيحاً بشأنه.', 'تلقيت رداً دون توضيح كافٍ.', 'لم أتلق رداً واضحاً.', 'لم يسبق لي تقديم رأي أو مقترح.', 'لا أتذكر بصورة كافية.', 'أفضل عدم الإجابة.')),
        'q16' => array('type' => 'radio', 'options' => array('نعم، في الغالب.', 'أحياناً تصل متأخرة.', 'نادراً ما كانت تصلني.', 'لا ينطبق على تجربتي.')),
        'q17' => array('type' => 'radio', 'options' => array('نعم، كان واضحاً.', 'إلى حدّ ما.', 'لا، لم يكن واضحاً.', 'لم أحتج إلى ذلك.')),
        'q18' => array('type' => 'checkbox', 'max' => 2, 'options' => array('مجموعات واتساب.', 'الاجتماعات واللقاءات المباشرة.', 'البريد الإلكتروني.', 'الاتصال الهاتفي.', 'الموقع الإلكتروني أو الصفحات الرسمية للجمعية.', 'قناة أخرى.')),
        'q19' => array('type' => 'radio', 'options' => array('نعم، مناسبة.', 'مناسبة جزئياً.', 'غير مناسبة.', 'لم أتولَّ مهام داخل الجمعية.')),
        'q20' => array('type' => 'radio', 'options' => array('نعم، فرص كافية.', 'فرص محدودة.', 'لم تُتح لي فرص.', 'لا ينطبق على تجربتي.')),
        'q21' => array('type' => 'radio', 'options' => array('نعم، شعرت بالتقدير.', 'أحياناً.', 'لا، لم أشعر بالتقدير.', 'لا ينطبق على تجربتي.')),
        'q22' => array('type' => 'checkbox', 'max' => 3, 'options' => array('الالتزامات الدراسية أو المهنية.', 'ظروف شخصية أو عائلية.', 'عدم وضوح المهام أو المسؤوليات.', 'صعوبات التنسيق أو التواصل.', 'عدم ملاءمة فرص المشاركة المتاحة.', 'تغير الاهتمامات أو الأولويات.', 'انخفاض الرغبة في المشاركة.', 'لم تتراجع مشاركتي أو تنقطع.', 'لم أشارك بصورة مباشرة.', 'لا أستطيع تحديد العوامل.', 'عامل آخر.', 'أفضل عدم الإجابة.')),
        'q23' => array('type' => 'radio', 'options' => array('نعم، متناسبة.', 'متناسبة جزئياً.', 'غير متناسبة.', 'لا تتوفر لدي معلومات كافية.')),
        'q24' => array('type' => 'radio', 'options' => array('منظمة بصورة جيدة.', 'تنظيم مقبول مع بعض النقائص.', 'تنظيم ضعيف.', 'لا تتوفر لدي معلومات كافية.')),
        'q25' => array('type' => 'radio', 'options' => array('نعم، واضحة.', 'واضحة إلى حدّ ما.', 'غير واضحة.', 'لا تتوفر لدي معلومات كافية.')),
        'q26' => array('type' => 'radio', 'options' => array('نعم، استفادة واضحة.', 'استفادة محدودة.', 'لم ألاحظ استفادة.', 'لا تتوفر لدي معلومات كافية.')),
        'q27' => array('type' => 'checkbox', 'max' => 3, 'options' => array('التربية والتعليم والدعم التربوي.', 'الأعمال الاجتماعية والمبادرات التضامنية.', 'الأنشطة الثقافية والفنية.', 'التطوع والمواطنة والعمل المجتمعي.', 'تنمية المهارات والتكنولوجيا.', 'لا أستطيع تحديد مجالات بعينها.', 'لا أرى مجالاً محدداً يمكنني اختياره.', 'لا تتوفر لدي معرفة كافية للحكم.', 'مجال آخر.')),
        'q28' => array('type' => 'radio', 'options' => array('نعم، كافية ومناسبة.', 'كافية جزئياً.', 'غير كافية.', 'لا تتوفر لدي معلومات كافية.')),
        'q29' => array('type' => 'radio', 'options' => array('نعم، متاحة بالقدر المناسب.', 'متاحة جزئياً.', 'غير متاحة.', 'لا تتوفر لدي معلومات كافية.')),
        'q30' => array('type' => 'checkbox', 'max' => 3, 'options' => array('تطوير الانخراطات والمساهمات الداخلية.', 'بناء شراكات مع مؤسسات عمومية أو خاصة.', 'التقدم بطلبات المنح وبرامج الدعم.', 'تعبئة التبرعات والمساهمات التطوعية.', 'تطوير أنشطة مدرة للدخل منسجمة مع أهداف الجمعية.', 'الجمع بين عدة مصادر دون تفضيل مصدر واحد.', 'لا تتوفر لدي معلومات كافية للاختيار.', 'مسار آخر.')),
        'q31' => array('type' => 'radio', 'options' => array('نعم، دقيقة.', 'دقيقة جزئياً.', 'غير دقيقة.', 'لا تتوفر لدي معلومات كافية.')),
        'q32' => array('type' => 'radio', 'options' => array('نعم، بسهولة.', 'بصعوبة نسبية.', 'لا، يصعب ذلك.', 'لا تتوفر لدي معلومات كافية.')),
        'q33' => array('type' => 'checkbox', 'max' => 3, 'options' => array('توثيق الأنشطة ونشر حصيلتها ونتائجها.', 'تحسين انتظام التواصل الرقمي.', 'تنظيم لقاءات وأنشطة للانفتاح على المجتمع.', 'تطوير العلاقات مع المؤسسات والشركاء.', 'توحيد الهوية البصرية والمواد التواصلية.', 'لا أرى إجراءً محدداً ذا أولوية.', 'لا أستطيع تحديد ذلك.', 'إجراء آخر.')),
        'q34' => array('type' => 'text', 'max_length' => 4000),
        'q35' => array('type' => 'text', 'max_length' => 4000),
        'q36' => array('type' => 'radio', 'options' => array('1 — ضعيفة جداً.', '2 — ضعيفة.', '3 — متوسطة.', '4 — جيدة.', '5 — جيدة جداً.', 'لا تتوفر لدي معرفة كافية لتقييم الحصيلة العامة.')),
        'q37' => array('type' => 'checkbox', 'max' => 3, 'options' => array('تطوير الحكامة والتنظيم الداخلي.', 'تحسين التخطيط ومتابعة تنفيذ الأعمال.', 'استقطاب المتطوعين وتكوينهم وتحفيزهم.', 'تنويع الموارد المالية وتعزيز الاستدامة.', 'تطوير جودة البرامج وطرق تقييم نتائجها.', 'توسيع الشراكات والتعاون المؤسساتي.', 'تحسين التواصل والإعلام والتوثيق.', 'تطوير مشاريع وأنشطة موجهة للمستفيدين.', 'مجال آخر.')),
        'q38' => array('type' => 'text', 'max_length' => 4000),
        'q39' => array('type' => 'checkbox', 'max' => 3, 'options' => array('أستطيع تحمل مهام منتظمة إذا كانت الظروف مناسبة.', 'أفضل المساهمة حسب الوقت المتاح.', 'أفضل المساهمة في أنشطة أو مشاريع محددة.', 'أرغب في المتابعة حالياً دون التزام بالمشاركة.', 'لا أنوي المشاركة خلال المرحلة المقبلة.', 'لم أحدد موقفي بعد.', 'أفضل عدم الإجابة.')),
        'q40' => array('type' => 'text', 'max_length' => 4000),
    );

    ksort($schema, SORT_NATURAL);
    return $schema;
}

function evaluation_other_options(): array
{
    return array(
        'q11' => 'جانب آخر.',
        'q18' => 'قناة أخرى.',
        'q22' => 'عامل آخر.',
        'q27' => 'مجال آخر.',
        'q30' => 'مسار آخر.',
        'q33' => 'إجراء آخر.',
        'q37' => 'مجال آخر.',
    );
}

function evaluation_string_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

function evaluation_clean_text(string $value, int $maxLength, string $field): ?string
{
    $value = str_replace(array("\r\n", "\r"), "\n", trim($value));
    if ($value === '') {
        return null;
    }
    if (preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', $value)) {
        throw new EvaluationRequestException('تتضمن ' . $field . ' محارف غير مسموح بها.', 422, 'invalid_answer');
    }
    if (evaluation_string_length($value) > $maxLength) {
        throw new EvaluationRequestException('تجاوزت ' . $field . ' الحد الأقصى المسموح.', 422, 'answer_too_long');
    }
    if (preg_match('/\b[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}\b/iu', $value)
        || preg_match('/(?:\+?\p{N}[\s().-]*){8,}/u', $value)) {
        throw new EvaluationRequestException('يرجى حذف البريد الإلكتروني أو رقم الهاتف من ' . $field . ' حفاظاً على سرية الاستمارة.', 422, 'direct_identifier_detected');
    }
    return $value;
}

function evaluation_normalize_response_id($value): string
{
    if (!is_string($value)) {
        throw new EvaluationRequestException('معرّف الاستجابة غير صالح. ابدأ استجابة جديدة وحاول مرة أخرى.', 422, 'invalid_response_id');
    }
    $responseId = strtolower(trim($value));
    if (!preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/', $responseId)) {
        throw new EvaluationRequestException('معرّف الاستجابة غير صالح. ابدأ استجابة جديدة وحاول مرة أخرى.', 422, 'invalid_response_id');
    }
    return $responseId;
}

function evaluation_validate_payload(array $payload): array
{
    $allowedTopLevel = array('survey_version', 'response_id', 'responses', 'other_details', 'website');
    foreach (array_keys($payload) as $key) {
        if (!is_string($key) || !in_array($key, $allowedTopLevel, true)) {
            throw new EvaluationRequestException('يتضمن الطلب حقلاً غير معروف.', 422, 'unknown_field');
        }
    }
    if (($payload['survey_version'] ?? '') !== evaluation_survey_version()) {
        throw new EvaluationRequestException('نسخة الاستمارة غير مدعومة.', 422, 'unsupported_version');
    }
    $responseId = evaluation_normalize_response_id($payload['response_id'] ?? null);
    if (!array_key_exists('responses', $payload) || !is_array($payload['responses'])) {
        throw new EvaluationRequestException('بنية الإجابات غير صالحة.', 422, 'invalid_responses');
    }
    if (isset($payload['other_details']) && !is_array($payload['other_details'])) {
        throw new EvaluationRequestException('بنية تفاصيل الإجابات الأخرى غير صالحة.', 422, 'invalid_other_details');
    }

    $schema = evaluation_question_schema();
    $incoming = $payload['responses'];
    foreach (array_keys($incoming) as $questionId) {
        if (!is_string($questionId) || !isset($schema[$questionId])) {
            throw new EvaluationRequestException('يتضمن الطلب رقم سؤال غير معروف.', 422, 'unknown_question');
        }
    }

    $normalized = array();
    foreach ($schema as $questionId => $definition) {
        $value = $incoming[$questionId] ?? null;
        if ($value === null || $value === '') {
            $normalized[$questionId] = null;
            continue;
        }
        if ($definition['type'] === 'text') {
            if (!is_string($value)) {
                throw new EvaluationRequestException('يجب أن تكون إجابة ' . $questionId . ' نصاً.', 422, 'invalid_answer');
            }
            $normalized[$questionId] = evaluation_clean_text($value, (int)$definition['max_length'], $questionId);
            continue;
        }
        if ($definition['type'] === 'radio') {
            if (!is_string($value) || !in_array($value, $definition['options'], true)) {
                throw new EvaluationRequestException('اختيار غير صالح في ' . $questionId . '.', 422, 'invalid_choice');
            }
            $normalized[$questionId] = $value;
            continue;
        }
        if (!is_array($value) || count($value) > (int)$definition['max']) {
            throw new EvaluationRequestException('عدد الاختيارات غير صالح في ' . $questionId . '.', 422, 'too_many_choices');
        }
        $choices = array();
        foreach ($value as $choice) {
            if (!is_string($choice) || !in_array($choice, $definition['options'], true)) {
                throw new EvaluationRequestException('اختيار غير صالح في ' . $questionId . '.', 422, 'invalid_choice');
            }
            if (in_array($choice, $choices, true)) {
                throw new EvaluationRequestException('لا يمكن تكرار الاختيار في ' . $questionId . '.', 422, 'duplicate_choice');
            }
            $choices[] = $choice;
        }
        $normalized[$questionId] = $choices === array()
            ? null
            : array_values(array_filter($definition['options'], static function (string $option) use ($choices): bool {
                return in_array($option, $choices, true);
            }));
    }

    $incomingOther = $payload['other_details'] ?? array();
    $otherOptions = evaluation_other_options();
    foreach (array_keys($incomingOther) as $questionId) {
        if (!is_string($questionId) || !isset($otherOptions[$questionId])) {
            throw new EvaluationRequestException('يتضمن الطلب تفصيلاً لسؤال غير معروف.', 422, 'unknown_other_detail');
        }
    }
    $normalizedOther = array();
    foreach ($incomingOther as $questionId => $detail) {
        if ($detail === null || $detail === '') {
            continue;
        }
        if (!is_string($detail)) {
            throw new EvaluationRequestException('يجب أن يكون توضيح ' . $questionId . ' نصاً.', 422, 'invalid_other_detail');
        }
        $answer = $normalized[$questionId] ?? null;
        $selectedOther = is_array($answer) ? in_array($otherOptions[$questionId], $answer, true) : $answer === $otherOptions[$questionId];
        if (!$selectedOther) {
            throw new EvaluationRequestException('أُرسل توضيح دون اختيار خانة «آخر» في ' . $questionId . '.', 422, 'orphan_other_detail');
        }
        $cleaned = evaluation_clean_text($detail, 400, 'توضيح ' . $questionId);
        if ($cleaned !== null) {
            $normalizedOther[$questionId] = $cleaned;
        }
    }
    ksort($normalizedOther, SORT_NATURAL);

    return array(
        'response_id' => $responseId,
        'responses' => $normalized,
        'other_details' => $normalizedOther,
        'answered_count' => count(array_filter($normalized, static function ($answer): bool {
            return $answer !== null && $answer !== array() && $answer !== '';
        })),
    );
}

function evaluation_assert_submission_rate_limit(): void
{
    $lastSubmitAt = (int)($_SESSION['evaluation_last_submit_at'] ?? 0);
    if ($lastSubmitAt > 0 && time() - $lastSubmitAt < evaluation_rate_limit_seconds()) {
        throw new EvaluationRequestException('تم استلام إجابة من هذه الجلسة قبل قليل. حاول لاحقاً.', 429, 'rate_limited');
    }
}

function evaluation_assert_submission_guard(array $payload, string $providedToken, bool $includeRateLimit = true): void
{
    $honeypot = $payload['website'] ?? '';
    if (!is_string($honeypot) || trim($honeypot) !== '') {
        throw new EvaluationRequestException('تعذر قبول الإرسال.', 400, 'invalid_submission');
    }
    $expectedToken = (string)($_SESSION['evaluation_csrf_token'] ?? '');
    $currentTokenMatches = $providedToken !== '' && $expectedToken !== '' && hash_equals($expectedToken, $providedToken);
    $previousToken = (string)($_SESSION['evaluation_previous_csrf_token'] ?? '');
    $previousResponseId = (string)($_SESSION['evaluation_previous_response_id'] ?? '');
    $rawResponseId = is_string($payload['response_id'] ?? null) ? strtolower(trim((string)$payload['response_id'])) : '';
    $previousTokenMatches = $providedToken !== ''
        && $previousToken !== ''
        && hash_equals($previousToken, $providedToken)
        && $rawResponseId !== ''
        && $previousResponseId !== ''
        && hash_equals($previousResponseId, $rawResponseId)
        && (int)($_SESSION['evaluation_previous_csrf_expires_at'] ?? 0) >= time();
    if (!$currentTokenMatches && !$previousTokenMatches) {
        throw new EvaluationRequestException('انتهت صلاحية جلسة الاستمارة. أعد تحميل الصفحة وحاول مرة أخرى.', 403, 'csrf_failed');
    }
    $startedAt = (int)($_SESSION['evaluation_started_at'] ?? 0);
    if (!$previousTokenMatches && ($startedAt === 0 || time() - $startedAt < evaluation_minimum_duration_seconds())) {
        throw new EvaluationRequestException('تم الإرسال بسرعة غير متوقعة. انتظر لحظات ثم حاول مرة أخرى.', 429, 'submitted_too_quickly');
    }
    if ($includeRateLimit) {
        evaluation_assert_submission_rate_limit();
    }
}

function evaluation_normalize_origin(string $url): ?string
{
    $parts = parse_url($url);
    if (!is_array($parts) || empty($parts['scheme']) || empty($parts['host'])) {
        return null;
    }
    $scheme = strtolower((string)$parts['scheme']);
    if (!in_array($scheme, array('http', 'https'), true)) {
        return null;
    }
    $host = strtolower((string)$parts['host']);
    $port = isset($parts['port']) ? (int)$parts['port'] : ($scheme === 'https' ? 443 : 80);
    return $scheme . '://' . $host . ':' . $port;
}

function evaluation_request_is_same_origin(): bool
{
    $fetchSite = strtolower((string)($_SERVER['HTTP_SEC_FETCH_SITE'] ?? ''));
    if ($fetchSite !== '' && $fetchSite !== 'same-origin') {
        return false;
    }
    $host = (string)($_SERVER['HTTP_HOST'] ?? '');
    $expected = evaluation_normalize_origin((is_https_request() ? 'https://' : 'http://') . $host);
    if ($expected === null) {
        return false;
    }
    $origin = trim((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
    if ($origin !== '') {
        $normalized = evaluation_normalize_origin($origin);
        return $normalized !== null && hash_equals($expected, $normalized);
    }
    $referer = trim((string)($_SERVER['HTTP_REFERER'] ?? ''));
    if ($referer !== '') {
        $normalized = evaluation_normalize_origin($referer);
        return $normalized !== null && hash_equals($expected, $normalized);
    }
    return $fetchSite === 'same-origin';
}

function evaluation_canonical_payload_hash(array $validated): string
{
    $canonical = array(
        'survey_version' => evaluation_survey_version(),
        'responses' => (array)($validated['responses'] ?? array()),
        'other_details' => (array)($validated['other_details'] ?? array()),
    );
    $json = json_encode($canonical, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        throw new RuntimeException('تعذر إنشاء بصمة ثابتة للاستجابة.');
    }
    return hash('sha256', $json);
}

function evaluation_response_path(string $responseId): string
{
    return evaluation_response_directory() . '/' . evaluation_normalize_response_id($responseId) . '.json';
}

function evaluation_idempotency_lock_path(string $responseId): string
{
    return AMJAD_LOCK_DIR . '/evaluation-response-' . hash('sha256', evaluation_normalize_response_id($responseId)) . '.lock';
}

function evaluation_submit_idempotently(array $validated, ?callable $beforeCreate = null): array
{
    $responseId = evaluation_normalize_response_id($validated['response_id'] ?? null);
    $contentHash = evaluation_canonical_payload_hash($validated);
    initialize_storage_directories();
    ensure_private_directory(evaluation_response_directory());
    $lock = fopen(evaluation_idempotency_lock_path($responseId), 'c+');
    if ($lock === false || !flock($lock, LOCK_EX)) {
        if (is_resource($lock)) {
            fclose($lock);
        }
        throw new RuntimeException('تعذر قفل الاستجابة للحفظ الآمن.');
    }

    try {
        $path = evaluation_response_path($responseId);
        if (is_file($path)) {
            $record = evaluation_read_submission($path);
            if ($record === null
                || !isset($record['response_id'], $record['content_hash'])
                || !hash_equals($responseId, (string)$record['response_id'])
                || !preg_match('/^[0-9a-f]{64}$/', (string)$record['content_hash'])) {
                throw new RuntimeException('سجل الاستجابة المتكررة غير صالح.');
            }
            if (!hash_equals((string)$record['content_hash'], $contentHash)) {
                throw new EvaluationRequestException('استُخدم معرّف الاستجابة نفسه مع إجابات مختلفة. ابدأ استجابة جديدة أو أعد إرسال المسودة الأصلية.', 409, 'response_id_conflict');
            }
            return array('record' => $record, 'idempotent_replay' => true);
        }

        if ($beforeCreate !== null) {
            $beforeCreate();
        }
        $record = array(
            'schema_version' => 2,
            'survey_version' => evaluation_survey_version(),
            'response_id' => $responseId,
            'submission_id' => bin2hex(random_bytes(16)),
            'submitted_at' => gmdate('c'),
            'answered_count' => (int)$validated['answered_count'],
            'content_hash' => $contentHash,
            'responses' => $validated['responses'],
        );
        if (!empty($validated['other_details'])) {
            $record['other_details'] = $validated['other_details'];
        }
        atomic_write_file($path, encode_json($record), 0600);
        return array('record' => $record, 'idempotent_replay' => false);
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function evaluation_store_submission(array $validated): array
{
    return evaluation_submit_idempotently($validated)['record'];
}

function evaluation_response_files(): array
{
    $directory = evaluation_response_directory();
    if (!is_dir($directory)) {
        return array();
    }
    $files = glob($directory . '/*.json') ?: array();
    usort($files, static function (string $left, string $right): int {
        $leftTime = (int)(filemtime($left) ?: 0);
        $rightTime = (int)(filemtime($right) ?: 0);
        return $rightTime <=> $leftTime ?: strcmp($right, $left);
    });
    return $files;
}

function evaluation_read_submission(string $path): ?array
{
    if (!is_file($path) || pathinfo($path, PATHINFO_EXTENSION) !== 'json') {
        return null;
    }
    $record = json_decode((string)file_get_contents($path), true);
    if (!is_array($record) || !isset($record['submission_id'], $record['submitted_at'], $record['responses']) || !is_array($record['responses'])) {
        return null;
    }
    return $record;
}

function evaluation_submission_summaries(int $limit = 50): array
{
    $summaries = array();
    foreach (evaluation_response_files() as $path) {
        $record = evaluation_read_submission($path);
        if ($record === null) {
            continue;
        }
        $summaries[] = array(
            'submission_id' => (string)$record['submission_id'],
            'submitted_at' => (string)$record['submitted_at'],
            'answered_count' => (int)($record['answered_count'] ?? 0),
            'survey_version' => (string)($record['survey_version'] ?? ''),
        );
        if (count($summaries) >= max(1, $limit)) {
            break;
        }
    }
    return $summaries;
}

function evaluation_statistics(): array
{
    $count = 0;
    $answered = 0;
    $latest = null;
    foreach (evaluation_response_files() as $path) {
        $record = evaluation_read_submission($path);
        if ($record === null) {
            continue;
        }
        $count++;
        $answered += (int)($record['answered_count'] ?? 0);
        $submittedAt = (string)($record['submitted_at'] ?? '');
        if ($latest === null || strcmp($submittedAt, $latest) > 0) {
            $latest = $submittedAt;
        }
    }
    return array(
        'count' => $count,
        'average_answered' => $count > 0 ? round($answered / $count, 1) : 0.0,
        'latest_at' => $latest,
    );
}

function evaluation_safe_csv_cell($value): string
{
    if (is_array($value)) {
        $value = implode(' | ', array_map('strval', $value));
    }
    $text = $value === null ? '' : (string)$value;
    if ($text !== '' && preg_match('/^[=+\-@\t\r]/u', $text)) {
        $text = "'" . $text;
    }
    return $text;
}

function evaluation_stream_json_export(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Content-Disposition: attachment; filename="amjad-evaluations-' . gmdate('Y-m-d') . '.json"');
    echo '{"exported_at":' . json_encode(gmdate('c')) . ',"survey_version":' . json_encode(evaluation_survey_version()) . ',"submissions":[';
    $first = true;
    foreach (evaluation_response_files() as $path) {
        $record = evaluation_read_submission($path);
        if ($record === null) {
            continue;
        }
        $encoded = json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($encoded === false) {
            continue;
        }
        echo $first ? '' : ',';
        echo $encoded;
        $first = false;
    }
    echo "]}\n";
}

function evaluation_stream_csv_export(): void
{
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="amjad-evaluations-' . gmdate('Y-m-d') . '.csv"');
    $output = fopen('php://output', 'wb');
    if ($output === false) {
        throw new RuntimeException('تعذر إنشاء ملف التصدير.');
    }
    fwrite($output, "\xEF\xBB\xBF");
    $questionIds = array_keys(evaluation_question_schema());
    $otherIds = array_keys(evaluation_other_options());
    fputcsv($output, array_merge(array('response_id', 'submission_id', 'submitted_at', 'survey_version', 'answered_count'), $questionIds, array_map(static fn(string $id): string => $id . '_other', $otherIds)), ',', '"', '\\');
    foreach (evaluation_response_files() as $path) {
        $record = evaluation_read_submission($path);
        if ($record === null) {
            continue;
        }
        $row = array(
            evaluation_safe_csv_cell($record['response_id'] ?? ''),
            evaluation_safe_csv_cell($record['submission_id'] ?? ''),
            evaluation_safe_csv_cell($record['submitted_at'] ?? ''),
            evaluation_safe_csv_cell($record['survey_version'] ?? ''),
            evaluation_safe_csv_cell($record['answered_count'] ?? 0),
        );
        foreach ($questionIds as $questionId) {
            $row[] = evaluation_safe_csv_cell($record['responses'][$questionId] ?? null);
        }
        foreach ($otherIds as $questionId) {
            $row[] = evaluation_safe_csv_cell($record['other_details'][$questionId] ?? null);
        }
        fputcsv($output, $row, ',', '"', '\\');
    }
    fclose($output);
}
