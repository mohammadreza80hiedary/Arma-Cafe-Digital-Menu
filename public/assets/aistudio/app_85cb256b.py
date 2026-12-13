import os
import json
import uuid
import hmac
import hashlib
import base64
from pathlib import Path
from flask import Flask, request, jsonify, send_from_directory, Response

app = Flask(__name__)

# مسیر ذخیره‌سازی دائمی روی سرور (در لیارا به دیسک متصل می‌شود روی /data)
DATA_DIR = Path(os.environ.get("ARMA_DATA_DIR", "/data")).resolve()
UPLOADS_DIR = (DATA_DIR / "uploads").resolve()
MENU_FILE = (DATA_DIR / "menu.json").resolve()
LEGACY_STATIC_DIR = Path("./static_menu").resolve()

# پسورد داشبورد مدیر کافه (قابل تغییر از طریق متغیر محیطی ARMA_ADMIN_PASSWORD در لیارا)
ADMIN_PASSWORD = os.environ.get("ARMA_ADMIN_PASSWORD", "1405")
SESSION_SECRET = os.environ.get("ARMA_SESSION_SECRET", "arma-cafe-shahinshahr-secret-key-2026")

MAX_UPLOAD_BYTES = 8 * 1024 * 1024  # حداکثر ۸ مگابایت برای فایل خام ورودی
ALLOWED_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

DEFAULT_MENU = {
  "categories": [
    {
      "id": "coffee",
      "titleFa": "لاین قهوه",
      "subFa": "عصاره‌گیری تازه و تخصصی",
      "iconKey": "coffee",
      "sortOrder": 1
    },
    {
      "id": "milk",
      "titleFa": "لاین شیر",
      "subFa": "نوشیدنی‌های گرم، مقوی و مخملی",
      "iconKey": "milk",
      "sortOrder": 2
    },
    {
      "id": "tea",
      "titleFa": "لاین چای و دمنوش",
      "subFa": "دم‌نوش‌های طبیعی و چای‌های اصیل",
      "iconKey": "tea",
      "sortOrder": 3
    },
    {
      "id": "breakfast",
      "titleFa": "صبحانه",
      "subFa": "صبحانه‌های گرم تابه‌ای و تست‌های تازه",
      "iconKey": "breakfast",
      "sortOrder": 4
    }
  ],
  "items": [
    {
      "id": "espresso-single",
      "category": "coffee",
      "nameFa": "اسپرسو تک",
      "subFa": "تک‌شات خالص و غلیظ",
      "price": 90,
      "badge": "کلاسیک",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/19026101/pexels-photo-19026101.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "عصاره‌گیری دقیق از دانه‌های برشته‌شده با کرمای طلایی، عطر غلیظ و پایان‌طعم ماندگار.",
      "intensity": 85,
      "sweetness": 10,
      "caffeine": 80,
      "notes": [
        "کرمای طلایی",
        "عطر برشته",
        "تازه‌آسیاب"
      ],
      "pairing": "ترکیب عالی در کنار تست بادام زمینی برای شروعی پرانرژی.",
      "moods": [
        "energy"
      ],
      "sortOrder": 1
    },
    {
      "id": "espresso-double",
      "category": "coffee",
      "nameFa": "اسپرسو دبل",
      "subFa": "دو شات خالص و پرانرژی",
      "price": 110,
      "badge": "پرفروش",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/14982157/pexels-photo-14982157.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "دو شات خالص اسپرسو با غلظت سنگین و گیرایی بالا؛ انتخاب اول عاشقان قهوه واقعی.",
      "intensity": 98,
      "sweetness": 10,
      "caffeine": 96,
      "notes": [
        "غلظت بالا",
        "کافئین قوی",
        "رست متعادل"
      ],
      "pairing": "همراهی فوق‌العاده با تست شکلات برای تعادل تلخی و شیرینی.",
      "moods": [
        "energy"
      ],
      "sortOrder": 2
    },
    {
      "id": "americano",
      "category": "coffee",
      "nameFa": "آمریکانو",
      "subFa": "قهوه دم‌آوری‌شده سبک و شفاف",
      "price": 130,
      "badge": "",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/15389639/pexels-photo-15389639.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "اسپرسوی تازه‌عصاره‌گیری‌شده ترکیب با آب داغ تصفیه‌شده؛ سبک، شفاف و مناسب نوشیدن طولانی.",
      "intensity": 68,
      "sweetness": 10,
      "caffeine": 82,
      "notes": [
        "شفاف و سبک",
        "بدون شیر",
        "عطر خالص قهوه"
      ],
      "pairing": "بهترین همراه برای مطالعه، کار روزمره و صبحانه گرم.",
      "moods": [
        "energy"
      ],
      "sortOrder": 3
    },
    {
      "id": "latte",
      "category": "coffee",
      "nameFa": "لاته",
      "subFa": "اسپرسو با شیر مخملی",
      "price": 230,
      "badge": "محبوب آرما",
      "featured": True,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/34994685/pexels-photo-34994685.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "هماهنگی لطیف اسپرسو با شیر گرم بخارداده‌شده و لایه نازک فوم ابریشمی با نقش اختصاصی.",
      "intensity": 55,
      "sweetness": 40,
      "caffeine": 60,
      "notes": [
        "بافت مخملی",
        "فوم ابریشمی",
        "ملایم و خوش‌عطر"
      ],
      "pairing": "انتخابی بی‌رقیب کنار تست شکلات در یک عصر آرام.",
      "moods": [
        "cozy",
        "energy"
      ],
      "sortOrder": 4
    },
    {
      "id": "mocha",
      "category": "coffee",
      "nameFa": "موکا",
      "subFa": "ترکیب قهوه و شکلات غلیظ",
      "price": 250,
      "badge": "شکلاتی",
      "featured": True,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/17506134/pexels-photo-17506134.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "پیوند دلنشین اسپرسوی غلیظ، شکلات تلخ مخملی و شیر بخارداده‌شده با عطری فراموش‌نشدنی.",
      "intensity": 70,
      "sweetness": 72,
      "caffeine": 62,
      "notes": [
        "شکلات غلیظ",
        "اسپرسو",
        "فوم شیر گرم"
      ],
      "pairing": "لذت دوچندان برای علاقه‌مندان به ترکیب قهوه و شکلات.",
      "moods": [
        "energy",
        "luxury"
      ],
      "sortOrder": 5
    },
    {
      "id": "cappuccino",
      "category": "coffee",
      "nameFa": "کاپوچینو",
      "subFa": "اسپرسو و فوم شیر پرحجم",
      "price": 220,
      "badge": "",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/10692898/pexels-photo-10692898.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "تعادل اصیل میان اسپرسو، شیر گرم و تاجی غنی و پرحجم از فوم لطیف شیر.",
      "intensity": 72,
      "sweetness": 32,
      "caffeine": 68,
      "notes": [
        "فوم غنی",
        "تعادل قهوه و شیر",
        "کلاسیک"
      ],
      "pairing": "گزینه‌ای ایده‌آل برای صبحانه همراه با تست بادام زمینی.",
      "moods": [
        "energy"
      ],
      "sortOrder": 6
    },
    {
      "id": "hot-chocolate",
      "category": "coffee",
      "nameFa": "هات چاکلت",
      "subFa": "شکلات داغ غلیظ و گرم",
      "price": 250,
      "badge": "پرطرفدار",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/14704654/pexels-photo-14704654.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "شکلات داغ غلیظ و خامه‌ای با بافت مخملی که حس گرما و آرامش را به لحظه‌هایتان می‌آورد.",
      "intensity": 75,
      "sweetness": 82,
      "caffeine": 18,
      "notes": [
        "بافت غلیظ",
        "کاکائو اصیل",
        "گرم و دلچسب"
      ],
      "pairing": "نوشیدنی محبوب روزهای خنک و دورهمی‌های صمیمی.",
      "moods": [
        "cozy",
        "luxury"
      ],
      "sortOrder": 7
    },
    {
      "id": "nescafe",
      "category": "coffee",
      "nameFa": "نسکافه",
      "subFa": "قهوه گرم و ملایم",
      "price": 200,
      "badge": "",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/10186611/pexels-photo-10186611.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "قهوه فوری خوش‌عطر با طعمی آشنا، گرم و متعادل برای یک استراحت دلپذیر.",
      "intensity": 50,
      "sweetness": 48,
      "caffeine": 52,
      "notes": [
        "ملایم و گرم",
        "طعم کلاسیک",
        "سبک"
      ],
      "pairing": "همراهی ساده و دلنشین در کنار تست شکلات.",
      "moods": [
        "cozy"
      ],
      "sortOrder": 8
    },
    {
      "id": "milk-cocoa",
      "category": "milk",
      "nameFa": "شیر کاکائو",
      "subFa": "شیر گرم با پودر کاکائو",
      "price": 240,
      "badge": "",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/28445280/pexels-photo-28445280.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "شیر تازه گرم‌شده با پودر کاکائوی مرغوب، لطیف و سرشار از حس نوستالژی دلنشین.",
      "intensity": 55,
      "sweetness": 68,
      "caffeine": 12,
      "notes": [
        "شیر تازه",
        "کاکائو مرغوب",
        "بافت سبک"
      ],
      "pairing": "ترکیب عالی با تست بادام زمینی برای یک میان‌وعده مقوی.",
      "moods": [
        "cozy"
      ],
      "sortOrder": 1
    },
    {
      "id": "milk-chocolate",
      "category": "milk",
      "nameFa": "شیر شکلات",
      "subFa": "شیر مخملی با شکلات ذوب‌شده",
      "price": 260,
      "badge": "شکلات واقعی",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/17506136/pexels-photo-17506136.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "شیر گرم و مخملی آمیخته با شکلات ذوب‌شده، با عمق طعم بیشتر و لطافت کرمی بی‌نظیر.",
      "intensity": 72,
      "sweetness": 78,
      "caffeine": 15,
      "notes": [
        "شکلات ذوب‌شده",
        "بافت کرمی",
        "شیر گرم"
      ],
      "pairing": "انتخاب رویایی شکلات‌دوستان بدون تلخی قهوه.",
      "moods": [
        "luxury"
      ],
      "sortOrder": 2
    },
    {
      "id": "milk-pistachio",
      "category": "milk",
      "nameFa": "شیر پسته",
      "subFa": "مقوی و مجلسی با پسته اعلا",
      "price": 280,
      "badge": "ویژه آرما",
      "featured": True,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/28893064/pexels-photo-28893064.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "ترکیب مجلسی و مقوی شیر داغ بخارداده‌شده با طعم اصیل پسته اعلا؛ امضای خوش‌طعم کافه آرما.",
      "intensity": 76,
      "sweetness": 64,
      "caffeine": 0,
      "notes": [
        "پسته اعلا",
        "بدون کافئین",
        "مقوی و مجلسی"
      ],
      "pairing": "یک نوشیدنی کامل و خاص که به تنهایی تمام توجه‌ها را جلب می‌کند.",
      "moods": [
        "luxury",
        "cozy"
      ],
      "sortOrder": 3
    },
    {
      "id": "milk-hazelnut",
      "category": "milk",
      "nameFa": "شیر فندق",
      "subFa": "شیر داغ با عطر فندق برشته",
      "price": 280,
      "badge": "ویژه آرما",
      "featured": True,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/15082978/pexels-photo-15082978.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "عطر گرم فندق برشته‌شده در بافت ابریشمی شیر داغ؛ نرم، معطر و بسیار دلنشین.",
      "intensity": 70,
      "sweetness": 66,
      "caffeine": 0,
      "notes": [
        "فندق برشته",
        "بدون کافئین",
        "عطر گرم"
      ],
      "pairing": "در کنار تست شکلات یک ترکیب فندقی-شکلاتی بی‌نظیر می‌سازد.",
      "moods": [
        "luxury"
      ],
      "sortOrder": 4
    },
    {
      "id": "milk-honey",
      "category": "milk",
      "nameFa": "شیر عسل",
      "subFa": "شیر گرم با عسل طبیعی",
      "price": 180,
      "badge": "طبیعی",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/3772492/pexels-photo-3772492.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "شیر داغ تازه شیرین‌شده با عسل طبیعی معطر؛ آرام‌بخش، مقوی و سرشار از حس طراوت.",
      "intensity": 45,
      "sweetness": 62,
      "caffeine": 0,
      "notes": [
        "عسل طبیعی",
        "آرام‌بخش",
        "بدون کافئین"
      ],
      "pairing": "عالی برای شب‌های آرام و در کنار تست بادام زمینی.",
      "moods": [
        "cozy",
        "luxury"
      ],
      "sortOrder": 5
    },
    {
      "id": "karak-tea",
      "category": "tea",
      "nameFa": "چای کرک",
      "subFa": "چای اصیل، شیر غلیظ و هل",
      "price": 250,
      "badge": "پیشنهاد باریستا",
      "featured": True,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/5946616/pexels-photo-5946616.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "چای اصیل دم‌کشیده با شیر غلیظ و عطر دل‌انگیز هل و ادویه‌های گرم؛ مخملی، معطر و پرانرژی.",
      "intensity": 82,
      "sweetness": 68,
      "caffeine": 50,
      "notes": [
        "هل معطر",
        "شیر غلیظ",
        "طبع گرم"
      ],
      "pairing": "بهترین انتخاب برای دورهمی‌های عصرانه و گفتگوهای صمیمی.",
      "moods": [
        "luxury",
        "cozy"
      ],
      "sortOrder": 1
    },
    {
      "id": "masala-tea",
      "category": "tea",
      "nameFa": "چای ماسالا",
      "subFa": "چای شیری ادویه‌دار و گرمابخش",
      "price": 250,
      "badge": "ادویه‌ای",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/5946623/pexels-photo-5946623.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "آمیزه‌ای گرمابخش از چای، شیر، دارچین، زنجبیل، هل و میخک با عطری پیچیده و نشاط‌آور.",
      "intensity": 84,
      "sweetness": 62,
      "caffeine": 48,
      "notes": [
        "دارچین و زنجبیل",
        "ادویه معطر",
        "گرمابخش"
      ],
      "pairing": "عالی برای رفع خستگی و تقویت انرژی در میانه روز.",
      "moods": [
        "luxury",
        "cozy"
      ],
      "sortOrder": 2
    },
    {
      "id": "green-tea",
      "category": "tea",
      "nameFa": "چای سبز",
      "subFa": "دم‌نوش شفاف و سرشار از طراوت",
      "price": 100,
      "badge": "سبک",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/29050880/pexels-photo-29050880.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "برگ‌های تازه چای سبز دم‌کشیده در دمای استاندارد؛ شفاف، گیاهی و سرشار از طراوت.",
      "intensity": 42,
      "sweetness": 0,
      "caffeine": 30,
      "notes": [
        "آنتی‌اکسیدان بالا",
        "طعم گیاهی شفاف",
        "سبک و سالم"
      ],
      "pairing": "مناسب برای لحظاتی که به یک نوشیدنی سبک و خالص نیاز دارید.",
      "moods": [
        "cozy"
      ],
      "sortOrder": 3
    },
    {
      "id": "sour-tea",
      "category": "tea",
      "nameFa": "چای ترش",
      "subFa": "دمنوش یاقوتی با طعم ملس",
      "price": 100,
      "badge": "یاقوتی",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/38293154/pexels-photo-38293154.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "دمنوش خوش‌رنگ گل چای ترش با طعم ملس، شاداب و بدون کافئین؛ چشم‌نواز و نشاط‌آور.",
      "intensity": 64,
      "sweetness": 18,
      "caffeine": 0,
      "notes": [
        "رنگ یاقوتی طبیعی",
        "طعم ملس",
        "بدون کافئین"
      ],
      "pairing": "انتخابی متفاوت و بانشاط برای استراحت میانه روز.",
      "moods": [
        "cozy"
      ],
      "sortOrder": 4
    },
    {
      "id": "relax-tea",
      "category": "tea",
      "nameFa": "چای آرامش",
      "subFa": "ترکیب گیاهان معطر آرام‌بخش",
      "price": 100,
      "badge": "آرام‌بخش",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/7383502/pexels-photo-7383502.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "ترکیب گل‌های آرام‌بخش و گیاهان معطر دم‌کشیده برای آرام کردن ذهن و رها شدن از شلوغی روز.",
      "intensity": 38,
      "sweetness": 10,
      "caffeine": 0,
      "notes": [
        "بابونه و گیاهان معطر",
        "ضد استرس",
        "بدون کافئین"
      ],
      "pairing": "پیشنهاد ویژه برای ساعات پایانی روز و مطالعه‌ای آرام.",
      "moods": [
        "cozy"
      ],
      "sortOrder": 5
    },
    {
      "id": "black-tea",
      "category": "tea",
      "nameFa": "چای سیاه",
      "subFa": "چای ایرانی خوش‌عطر و تازه‌دم",
      "price": 100,
      "badge": "تازه‌دم",
      "featured": False,
      "available": True,
      "isFood": False,
      "img": "https://images.pexels.com/photos/31959376/pexels-photo-31959376.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "چای ایرانی خوش‌رنگ و معطر، تازه‌دم با عطر اصیل و دلنشین؛ بهترین همراه صبحانه‌های گرم.",
      "intensity": 62,
      "sweetness": 0,
      "caffeine": 45,
      "notes": [
        "خوش‌عطر",
        "تازه‌دم",
        "اصیل ایرانی"
      ],
      "pairing": "همراه کلاسیک املت مخصوص، پنیر برشته و نیمرو.",
      "moods": [
        "cozy",
        "breakfast"
      ],
      "sortOrder": 6
    },
    {
      "id": "special-omelette",
      "category": "breakfast",
      "nameFa": "املت مخصوص",
      "subFa": "تابه‌ای داغ با گوجه تازه و ادویه مخصوص",
      "price": 350,
      "badge": "ویژه صبحانه",
      "featured": True,
      "available": True,
      "isFood": True,
      "img": "https://images.pexels.com/photos/37556579/pexels-photo-37556579.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "املت تازه و جاافتاده با گوجه‌فرنگی رسیده، ادویه مخصوص کافه آرما و تخم‌مرغ تازه، سرو شده داغ.",
      "intensity": 86,
      "sweetness": 25,
      "caffeine": 90,
      "notes": [
        "گوجه تازه",
        "ادویه مخصوص",
        "سرو داغ"
      ],
      "pairing": "لذت کلاسیک در کنار چای سیاه تازه‌دم.",
      "moods": [
        "breakfast"
      ],
      "sortOrder": 1
    },
    {
      "id": "panir-bereshte",
      "category": "breakfast",
      "nameFa": "پنیر برشته",
      "subFa": "صبحانه اصیل ایرانی با کره و سبزی معطر",
      "price": 350,
      "badge": "سنتی و گرم",
      "featured": False,
      "available": True,
      "isFood": True,
      "img": "https://images.pexels.com/photos/30855418/pexels-photo-30855418.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "پنیر تفت‌داده‌شده در کره معطر همراه با سبزیجات معطر و طعم اصیل صبحانه‌های ایرانی، سرو شده داغ.",
      "intensity": 80,
      "sweetness": 20,
      "caffeine": 85,
      "notes": [
        "کره معطر",
        "سبزیجات تازه",
        "طعم اصیل"
      ],
      "pairing": "ترکیبی فوق‌العاده در کنار چای سیاه یا چای کرک.",
      "moods": [
        "breakfast"
      ],
      "sortOrder": 2
    },
    {
      "id": "nimroo",
      "category": "breakfast",
      "nameFa": "نیمرو",
      "subFa": "تخم‌مرغ تازه پخته‌شده در کره طبیعی",
      "price": 350,
      "badge": "تازه‌پز",
      "featured": False,
      "available": True,
      "isFood": True,
      "img": "https://images.pexels.com/photos/6294467/pexels-photo-6294467.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "تخم‌مرغ تازه پخته‌شده در کره با زرده لطیف و عطر فلفل سیاه تازه‌آسیاب، سرو شده داغ.",
      "intensity": 70,
      "sweetness": 10,
      "caffeine": 82,
      "notes": [
        "تخم‌مرغ تازه",
        "کره طبیعی",
        "پخت دقیق"
      ],
      "pairing": "شروعی ساده و مقوی کنار چای سیاه یا آمریکانو.",
      "moods": [
        "breakfast"
      ],
      "sortOrder": 3
    },
    {
      "id": "sausage-egg",
      "category": "breakfast",
      "nameFa": "سوسیس تخم مرغ",
      "subFa": "صبحانه کامل تابه‌ای و سیرکننده",
      "price": 350,
      "badge": "پرطرفدار",
      "featured": False,
      "available": True,
      "isFood": True,
      "img": "https://images.pexels.com/photos/10794158/pexels-photo-10794158.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "برش‌های طلایی‌شده سوسیس مرغوب در کنار تخم‌مرغ تازه و ادویه‌های معطر؛ یک صبحانه کامل و سیرکننده.",
      "intensity": 90,
      "sweetness": 15,
      "caffeine": 95,
      "notes": [
        "سوسیس مرغوب",
        "سرو داغ در تابه",
        "صبحانه کامل"
      ],
      "pairing": "بسیار دلچسب در کنار چای سیاه ایرانی یا اسپرسو.",
      "moods": [
        "breakfast"
      ],
      "sortOrder": 4
    },
    {
      "id": "toast-peanut",
      "category": "breakfast",
      "nameFa": "تست بادام زمینی",
      "subFa": "نان تست طلایی با کره بادام‌زمینی",
      "price": 350,
      "badge": "انرژی‌زا",
      "featured": False,
      "available": True,
      "isFood": True,
      "img": "https://images.pexels.com/photos/6659683/pexels-photo-6659683.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "نان تست برشته و طلایی با لایه‌ای غنی از کره بادام‌زمینی مقوی؛ شروعی سالم و خوش‌طعم.",
      "intensity": 68,
      "sweetness": 52,
      "caffeine": 80,
      "notes": [
        "نان تست طلایی",
        "کره بادام‌زمینی",
        "مقوی"
      ],
      "pairing": "ترکیب عالی در کنار کاپوچینو، آمریکانو یا شیر عسل.",
      "moods": [
        "breakfast",
        "energy"
      ],
      "sortOrder": 5
    },
    {
      "id": "toast-chocolate",
      "category": "breakfast",
      "nameFa": "تست شکلات",
      "subFa": "نان تست گرم با کرم شکلات فندقی",
      "price": 350,
      "badge": "شیرین و گرم",
      "featured": False,
      "available": True,
      "isFood": True,
      "img": "https://images.pexels.com/photos/6966407/pexels-photo-6966407.jpeg?auto=compress&cs=tinysrgb&w=600",
      "desc": "نان تست گرم و ترد همراه با کرم شکلات فندقی مخملی؛ صبحانه و میان‌وعده‌ای وسوسه‌انگیز.",
      "intensity": 74,
      "sweetness": 86,
      "caffeine": 75,
      "notes": [
        "نان تست گرم",
        "کرم شکلات فندقی",
        "ترد و مخملی"
      ],
      "pairing": "همراهی بی‌نظیر با اسپرسو دبل یا لاته.",
      "moods": [
        "breakfast"
      ],
      "sortOrder": 6
    }
  ]
}


def ensure_storage():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    if not MENU_FILE.exists():
        MENU_FILE.write_text(
            json.dumps(DEFAULT_MENU, ensure_ascii=False, indent=2),
            encoding="utf-8"
        )


def load_menu():
    ensure_storage()
    try:
        raw = json.loads(MENU_FILE.read_text(encoding="utf-8"))
        if isinstance(raw, dict) and isinstance(raw.get("categories")) and isinstance(raw.get("items")):
            return raw
    except Exception:
        pass
    data = json.loads(json.dumps(DEFAULT_MENU, ensure_ascii=False))
    save_menu(data)
    return data


def save_menu(data):
    ensure_storage()
    tmp_file = MENU_FILE.with_suffix(".tmp")
    tmp_file.write_text(
        json.dumps(data, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )
    os.replace(tmp_file, MENU_FILE)


def sign_token(exp_ts: int) -> str:
    payload = f"arma_admin:{exp_ts}".encode("utf-8")
    sig = hmac.new(SESSION_SECRET.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    raw = f"{exp_ts}:{sig}".encode("utf-8")
    return base64.urlsafe_b64encode(raw).decode("ascii")


def verify_token(token: str) -> bool:
    import time
    if not token:
        return False
    try:
        decoded = base64.urlsafe_b64decode(token.encode("ascii")).decode("utf-8")
        exp_str, sig = decoded.split(":", 1)
        exp_ts = int(exp_str)
        if exp_ts < int(time.time()):
            return False
        expected = hmac.new(
            SESSION_SECRET.encode("utf-8"),
            f"arma_admin:{exp_ts}".encode("utf-8"),
            hashlib.sha256
        ).hexdigest()
        return hmac.compare_digest(sig, expected)
    except Exception:
        return False


def is_authorized() -> bool:
    auth_hdr = request.headers.get("Authorization", "")
    token = ""
    if auth_hdr.startswith("Bearer "):
        token = auth_hdr[7:].strip()
    if not token:
        token = request.cookies.get("arma_admin_token", "")
    return verify_token(token)


@app.after_request
def add_no_store_for_api(resp):
    if request.path.startswith("/api/") or request.path.startswith("/dashboard"):
        resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    return resp


# ------------------------------------------------------------------------------
# صفحه اصلی منوی مشتریان و داشبورد مدیریت در یک برنامه واحد
# ------------------------------------------------------------------------------
@app.get("/")
@app.get("/index.html")
def serve_unified_app():
    return send_from_directory(Path(".").resolve(), "index.html")


@app.get("/dashboard")
@app.get("/dashboard/")
@app.get("/admin")
@app.get("/admin.html")
def serve_dashboard_route():
    return send_from_directory(Path(".").resolve(), "index.html")


@app.get("/uploads/<path:filename>")
def serve_uploaded_image(filename):
    ensure_storage()
    return send_from_directory(UPLOADS_DIR, filename)


# سازگاری اگر کسی عکس را با مسیر نسبی ./uploads/... درخواست کند
@app.get("/<path:subpath>")
def serve_fallback_paths(subpath):
    if subpath.startswith("uploads/"):
        ensure_storage()
        rel_name = subpath[len("uploads/"):]
        return send_from_directory(UPLOADS_DIR, rel_name)
    if LEGACY_STATIC_DIR.exists():
        candidate = (LEGACY_STATIC_DIR / subpath).resolve()
        if candidate.is_file() and str(candidate).startswith(str(LEGACY_STATIC_DIR)):
            return send_from_directory(LEGACY_STATIC_DIR, subpath)
    return Response("Not Found", status=404)


# ------------------------------------------------------------------------------
# API احراز هویت داشبورد (فقط با پسورد)
# ------------------------------------------------------------------------------
@app.post("/api/auth/login")
def api_login():
    import time
    body = request.get_json(silent=True) or {}
    password = str(body.get("password", ""))
    if not hmac.compare_digest(password, ADMIN_PASSWORD):
        return jsonify({"ok": False, "error": "پسورد داشبورد اشتباه است."}), 401

    exp_ts = int(time.time()) + 60 * 60 * 24 * 7  # اعتبار ۷ روزه توکن
    token = sign_token(exp_ts)
    resp = jsonify({"ok": True, "token": token})
    resp.set_cookie(
        "arma_admin_token",
        token,
        max_age=60 * 60 * 24 * 7,
        httponly=True,
        samesite="Lax",
        path="/"
    )
    return resp


@app.post("/api/auth/logout")
def api_logout():
    resp = jsonify({"ok": True})
    resp.delete_cookie("arma_admin_token", path="/")
    return resp


@app.get("/api/auth/check")
def api_auth_check():
    return jsonify({"ok": True, "authenticated": is_authorized()})


# ------------------------------------------------------------------------------
# API منو و آپلود لوکال عکس روی سرور
# ------------------------------------------------------------------------------
@app.get("/api/menu")
def api_get_menu():
    data = load_menu()
    return jsonify({
        "ok": True,
        "categories": data.get("categories", []),
        "items": data.get("items", [])
    })


@app.put("/api/menu")
def api_replace_menu():
    if not is_authorized():
        return jsonify({"ok": False, "error": "ابتدا پسورد داشبورد را وارد کنید."}), 401
    body = request.get_json(silent=True) or {}
    categories = body.get("categories")
    items = body.get("items")
    if not isinstance(categories, list) or not isinstance(items, list):
        return jsonify({"ok": False, "error": "ساختار داده‌های منو معتبر نیست."}), 400
    payload = {"categories": categories, "items": items}
    save_menu(payload)
    return jsonify({"ok": True, "categories": categories, "items": items})


@app.post("/api/upload")
def api_upload_photo():
    if not is_authorized():
        return jsonify({"ok": False, "error": "ابتدا پسورد داشبورد را وارد کنید."}), 401

    ensure_storage()
    if "file" not in request.files:
        return jsonify({"ok": False, "error": "فایل عکس ارسال نشده است."}), 400

    file = request.files["file"]
    if not file or not file.filename:
        return jsonify({"ok": False, "error": "نام فایل معتبر نیست."}), 400

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTS:
        ext = ".jpg"

    raw_bytes = file.read(MAX_UPLOAD_BYTES + 1)
    if len(raw_bytes) == 0:
        return jsonify({"ok": False, "error": "فایل عکس خالی است."}), 400
    if len(raw_bytes) > MAX_UPLOAD_BYTES:
        return jsonify({"ok": False, "error": "حجم عکس بیشتر از حد مجاز است."}), 400

    unique_name = f"arma-{uuid.uuid4().hex[:12]}{ext}"
    dest_path = (UPLOADS_DIR / unique_name).resolve()
    if not str(dest_path).startswith(str(UPLOADS_DIR)):
        return jsonify({"ok": False, "error": "مسیر فایل نامعتبر است."}), 400

    dest_path.write_bytes(raw_bytes)
    public_url = f"/uploads/{unique_name}"
    return jsonify({"ok": True, "url": public_url, "filename": unique_name})


@app.post("/api/reset")
def api_reset_menu():
    if not is_authorized():
        return jsonify({"ok": False, "error": "ابتدا پسورد داشبورد را وارد کنید."}), 401
    fresh = json.loads(json.dumps(DEFAULT_MENU, ensure_ascii=False))
    save_menu(fresh)
    return jsonify({"ok": True, "categories": fresh["categories"], "items": fresh["items"]})


if __name__ == "__main__":
    ensure_storage()
    port = int(os.environ.get("PORT", 8080))
    app.run(host="0.0.0.0", port=port)
