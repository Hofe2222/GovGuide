class ProblemAnalyzer {
  constructor() {
    this.rules = [
      {
        agency: "أبشر",
        keywords: ["سيارة", "حادث", "إشارة", "مخالفة", "سرعة"],
        link: "https://www.absher.sa" 
      },
      {
        agency: "البلدية",
        keywords: ["نظافة", "نفايات", "حفرة", "إنارة", "رصيف"],
        link: "https://www.balady.gov.sa" 
      },
      {
        agency: "وزارة النقل",
        keywords: ["جاهز", "كريم", "اوبر", "بولت", "جيني", "كيتا", "نعناع", "نينجا"],
        link: "https://www.mot.gov.sa" 
      },
      {
        agency: "الأمن العام",
        keywords: ["سرقة", "اعتداء", "تهديد", "إزعاج"],
        link: "https://ps.moi.gov.sa" 
      },
      {
        agency: "وزارة التجارة",
        keywords: ["غش", "سعر", "فاتورة", "محل"],
        link: "https://www.mc.gov.sa" 
      }
    ];
  }

  analyze(problemText) {
    if (!problemText) return null;
    const text = problemText.toLowerCase();

    for (const rule of this.rules) {
      for (const keyword of rule.keywords) {
        if (text.includes(keyword)) {
          return {
            agency: rule.agency,
            matchedKeyword: keyword,
            
            message: "الجهة المختصة: " + rule.agency,
            reason: "تم اختيار هذه الجهة لأن المشكلة تحتوي على كلمة " + keyword,
            link: rule.link
          };
        }
      }
    }

    return {
      agency: "غير محدد",
      matchedKeyword: null,
      message: "لم نتمكن من تحديد الجهة المختصة",
      reason: "لم يتم العثور على كلمات مفتاحية كافية",
      link: "#"
    };
  } 
}

module.exports = ProblemAnalyzer;
 