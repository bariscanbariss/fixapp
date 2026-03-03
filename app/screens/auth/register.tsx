import React, { useState } from 'react';
import { View, TouchableOpacity, ScrollView, Keyboard, Modal, StyleSheet } from 'react-native';
import { useLocalization } from '@fluent/react';
import Text from '@components/common/text';
import Input from '@components/common/input';
import Button from '@components/common/button';
import { useCustomer } from '@data/customer-context';
import { useNavigation } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Icon from '@react-native-vector-icons/ant-design';
import MaterialIcon from '@react-native-vector-icons/material-design-icons';
import { useColors } from '@styles/hooks';

const registerSchema = z
  .object({
    firstName: z.string().min(2, 'Ad en az 2 karakter olmalıdır'),
    lastName: z.string().min(2, 'Soyad en az 2 karakter olmalıdır'),
    email: z.string().email('Geçerli bir e-posta adresi giriniz'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Şifreler eşleşmiyor',
    path: ['confirmPassword'],
  });

type RegisterSchema = z.infer<typeof registerSchema>;

// Contract content
const contracts = {
  membership: {
    title: 'Üyelik Sözleşmesi',
    content: `PAZARYERİ VE ELEKTRONİK TİCARET ARACILIK SÖZLEŞMESİ

BANGOO ELEKTRONİK PAZARYERİ TÜM SÖZLEŞMELER, POLİTİKALAR VE EKLER

Platform İşleticisi: Damla Koç and Sisters TRD. LTD. (MŞ28721)
("Bangoo" / "Platform")

İşbu metinler, Bangoo elektronik pazaryeri platformu kapsamında;
• Alıcılar (Müşteriler)
• Satıcılar (Mağazalar)
için geçerli olan tüm sözleşme, politika, kural ve ekleri kapsar.

BANGOO ELEKTRONİK PAZARYERİ GENEL KULLANIM, ÜYELİK VE SÖZLEŞMELER METNİ

BİRİNCİ BÖLÜM – GENEL HÜKÜMLER

Madde 1 – Taraflar
İşbu metin; Damla Koç and Sisters TRD. Ltd. (MŞ28721) tarafından işletilen BANGOO isimli elektronik pazaryeri platformu ("Platform") ile işbu Platform'u kullanan Alıcılar (Müşteriler) ve Satıcılar (Mağazalar) ve/veya Kurumsal Satıcı ve/veya Bireysel Satıcı (ki bundan sonra birlikte "Satıcı" olarak anılacaktır) arasında elektronik ortamda akdedilmiştir.

Madde 2 – Platformun Hukuki Niteliği
a) Platform; Fasıl 261 Haksız Fiiller Yasası, Fasıl 148 Tüketicileri Koruma Yasası, KKTC Vergi Mevzuatı ve ilgili sair KKTC mevzuatı çerçevesinde kurulmuştur.
b) Taraflar, işbu sözleşmenin KKTC hukukuna tabi olduğunu kabul eder.
c) 47/2018 Elektronik İşlemler Yasası kapsamında işbu platform, aracı hizmet sağlayıcıdır.
d) İşbu platform Satıcı ile Alıcı arasında kurulan satış sözleşmesine taraf ve/veya müdahil değildir. (İşbu madde Fasıl 261 Haksız Fiiller Yasası uyarınca Platform'un sorumluluğunu sınırlamak amacıyla düzenlenmiştir.)
e) Satılan ürünlerin ayıbı, teslimi, iadesi ve mevzuata uygunluğundan sorumlu tutulamaz.
f) Taraflar arasında işçi–işveren, acentelik, bayilik, ortaklık veya vekâlet ilişkisi bulunmamaktadır.
g) Platform'un sorumluluğu, 47/2018 Elektronik İşlemler Yasası kapsamında aracı hizmet sağlayıcı olmakla sınırlıdır.

Madde 3 – Sözleşmenin Konusu
İşbu sözleşmenin konusu; Platform'un, Satıcıların ürün ve/veya hizmetlerini Alıcılara ve/veya üçüncü kişilere sunmalarına aracılık etmesi, Satıcıların ise işbu hizmet karşılığında Platform'a komisyon ödemesidir.

Madde 4 – Sözleşmelerin Kapsamı
İşbu doküman;
▪ Alıcı sözleşmelerini,
▪ Satıcı sözleşmelerini,
▪ Komisyon, ödeme, kampanya ve operasyonel kuralları tek ve ayrılmaz bir bütün olarak düzenler.

Madde 5 – Elektronik Onay
İşbu platform'a üye olan herkes, aşağıda yer alan tüm sözleşmeleri tek seferde okuduğunu ve kabul ettiğini beyan eder.

BANGOO ÜYELİK SÖZLEŞMESİ

MADDE 1 – TARAFLAR
Bu Üyelik Sözleşmesi; Bir tarafta Damla Koç and Sisters TRD. LTD. (MŞ28721) tarafından işletilen Bangoo elektronik pazaryeri platformu ile, Diğer tarafta Bangoo'ya elektronik ortamda üye olan gerçek kişi ("Üye") arasında akdedilmiştir.

MADDE 2 – KONU
İşbu sözleşmenin konusu; Alıcı'nın Platform'a üye olması, hesabını kullanması ve/veya alışveriş yapması ve/veya işbu platformdan faydalanmasına ilişkin şartları ve/veya usul ve esasları düzenler ve/veya belirler.

MADDE 3 – PLATFORMUN HUKUKİ NİTELİĞİ
İşbu platform ve/veya Bangoo, aracı hizmet sağlayıcıdır. Platform, satıcı ile alıcı arasında kurulan satış sözleşmelerinin tarafı değildir.

MADDE 4 – ÜYELİK ŞARTLARI ve ALICININ YÜKÜMLÜLÜKLERİ
Üyelik ücretsizdir. 18 yaşından küçükler üye olamaz. Üye, verdiği bilgilerin doğru ve güncel olduğunu kabul eder. Hesabını üçüncü kişilerle paylaşmamayı kabul eder. Platform, işbu sözleşmeye aykırı davranışlarda üyeliği askıya alabilir ve/veya kalıcı olarak sonlandırabilir. Keza işbu platform içerik ve hesap denetimi yapabilir.

MADDE 6 – MESAFELİ SATIŞ SÖZLEŞMESİ
Her siparişte; Satıcı ile Alıcı arasında, K.K.T.C Fasıl 148 Tüketicileri Koruma Yasası uyarınca ayrı bir mesafeli satış sözleşmesi kurulmuş sayılır. (Platform'un işbu sözleşmeye taraf olmadığı taraflarca kabul edilmiştir.)

MADDE 7 – ÖN BİLGİLENDİRME FORMU
Sipariş öncesinde Alıcı'ya;
- Ürün bilgileri
- Satıcı bilgileri
- Fiyat
- Kargo
- Cayma hakkı
açıkça sunulur.

MADDE 8 – CAYMA HAKKI, İADE VE İPTAL KOŞULLARI
Cayma Hakkı: Alıcı, ürünü teslim aldıktan sonra 14 gün içinde sebep göstermeksizin cayma hakkını kullanabilir.
Kargo Ücretleri:
- Cayma hakkı iadesinde: Kargo Satıcı'ya aittir.
- Ayıplı ürünlerde: Kargo her durumda Satıcı'ya aittir.
Platform yalnızca teknik aracıdır.

MADDE 12 – YÜRÜRLÜK VE YETKİ
İşbu sözleşmeler elektronik ortamda onaylandığı tarihte yürürlüğe girer. Uyuşmazlıklarda KKTC Hukuku uygulanır ve Lefkoşa Kaza Mahkemeleri yetkilidir.

MADDE 14 – YETKİ
Uyuşmazlıklarda KKTC Hukuku uygulanır ve Lefkoşa Kaza Mahkemeleri yetkilidir.`,
  },
  kvkk: {
    title: 'KVKK Aydınlatma Metni',
    content: `KİŞİSEL VERİLERİN KORUNMASI VE VERİ AYDINLATMA METNİ

MADDE 9 – GİZLİLİK VE VERİ AYDINLATMA

Platform, alıcıya ait kişisel verileri 47/2018 Elektronik İşlemler Yasası ve ilgili KKTC mevzuatı uyarınca işler ve korur.

İşlenen Kişisel Veriler:
- Kimlik bilgileri (ad, soyad)
- İletişim bilgileri (e-posta, telefon, adres)
- Müşteri işlem bilgileri (sipariş geçmişi, ödeme bilgileri)
- Pazarlama bilgileri (alışveriş tercihleri)
- Cihaz ve tarayıcı bilgileri

Kişisel Verilerin İşlenme Amaçları:
- Üyelik işlemlerinin yürütülmesi
- Sipariş ve teslimat süreçlerinin yönetimi
- Müşteri memnuniyeti ve destek hizmetleri
- Yasal yükümlülüklerin yerine getirilmesi

MADDE 13 – VERİ VE GİZLİLİK

Platform, alıcıya ait verileri 47/2018 Elektronik İşlemler Yasası ve ilgili KKTC mevzuatı uyarınca işler ve saklar.

Alıcı, Platform'un veri işleme faaliyetlerine açık rıza verdiğini kabul eder.

Haklarınız:
Kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, düzeltilmesini veya silinmesini isteme haklarına sahipsiniz.`,
  },
  privacy: {
    title: 'Gizlilik Politikası',
    content: `BANGOO GİZLİLİK VE ÇEREZ POLİTİKASI

Son güncelleme: Mart 2026

Platform İşleticisi: Damla Koç and Sisters TRD. LTD. (MŞ28721)

MADDE 9 – GİZLİLİK VE VERİ AYDINLATMA

Bangoo olarak gizliliğinize saygı duyuyoruz. Bu politika, kişisel bilgilerinizin nasıl toplandığını, kullanıldığını ve korunduğunu açıklar.

Platform, alıcıya ait kişisel verileri 47/2018 Elektronik İşlemler Yasası ve ilgili KKTC mevzuatı uyarınca işler ve korur.

MADDE 10 – ÇEREZ (COOKIE) POLİTİKASI

Platform'da aşağıdaki çerez türleri kullanılabilir:
- Zorunlu çerezler: Platform'un düzgün çalışması için gerekli çerezlerdir.
- Analitik çerezler: Kullanıcı davranışlarını analiz etmek için kullanılır.
- Pazarlama çerezleri: Kişiselleştirilmiş reklamlar sunmak için kullanılır.

MADDE 13 – VERİ VE GİZLİLİK

Platform, alıcıya ait verileri 47/2018 Elektronik İşlemler Yasası ve ilgili KKTC mevzuatı uyarınca işler ve saklar.

Alıcı, Platform'un veri işleme faaliyetlerine açık rıza verdiğini kabul eder.

MADDE 14 – YETKİ

Uyuşmazlıklarda KKTC Hukuku uygulanır ve Lefkoşa Kaza Mahkemeleri yetkilidir.`,
  },
  commercial: {
    title: 'Ticari İleti İzni',
    content: `MADDE 11 – ELEKTRONİK TİCARİ İLETİŞİM İZNİ

Bangoo elektronik pazaryeri platformu (Damla Koç and Sisters TRD. LTD. - MŞ28721) tarafından tarafıma;

Alıcı aşağıdaki yollarla ticari elektronik ileti gönderilmesine açık rıza verir:
- SMS
- E-posta
- Bildirim (uygulama içi bildirim)

Gönderilecek iletiler:
- Kampanya ve indirim bilgilendirmeleri
- Yeni ürün ve hizmet duyuruları
- Kişiselleştirilmiş ürün önerileri
- Özel gün kutlamaları ve hediye fırsatları

Bu izni dilediğiniz zaman hesap ayarlarından veya iletilerdeki "abonelikten çık" bağlantısından kaldırabilirsiniz.

İşbu izin, 47/2018 Elektronik İşlemler Yasası ve ilgili KKTC mevzuatı kapsamında verilmiştir.`,
  },
};

const Register = () => {
  const { l10n } = useLocalization();
  const [loading, setLoading] = useState(false);
  const { register: registerCustomer } = useCustomer();
  const navigation = useNavigation();
  const colors = useColors();

  // Contract agreements
  const [agreeMembership, setAgreeMembership] = useState(false);
  const [agreeKvkk, setAgreeKvkk] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeCommercial, setAgreeCommercial] = useState(false);

  // Contract modal
  const [showContract, setShowContract] = useState(false);
  const [activeContract, setActiveContract] = useState<keyof typeof contracts>('membership');

  const allRequiredAgreed = agreeMembership && agreeKvkk && agreePrivacy;

  const {
    control,
    handleSubmit,
    setError: setFormError,
    getValues,
    formState: { errors },
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const generateVerificationCode = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const onSubmit = async (data: RegisterSchema) => {
    if (!allRequiredAgreed) {
      setFormError('root', {
        type: 'manual',
        message: 'Zorunlu sözleşmeleri kabul etmeniz gerekmektedir.',
      });
      return;
    }

    try {
      Keyboard.dismiss();
      setLoading(true);

      // Generate 6-digit verification code
      const verificationCode = generateVerificationCode();

      // In a real app, this would send the code via the backend API
      // For now, we'll pass it to the OTP screen
      console.log('Verification code:', verificationCode);

      // Navigate to OTP verification screen
      navigation.navigate('EnterOTP', {
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        verificationCode: verificationCode,
        source: 'register',
        agreeCommercial: agreeCommercial,
      });
    } catch (err) {
      setFormError('root', {
        type: 'manual',
        message:
          err instanceof Error
            ? err.message
            : 'Kayıt işlemi başarısız oldu',
      });
    } finally {
      setLoading(false);
    }
  };

  const openContract = (contractKey: keyof typeof contracts) => {
    setActiveContract(contractKey);
    setShowContract(true);
  };

  const toggleAllContracts = () => {
    const newValue = !allRequiredAgreed;
    setAgreeMembership(newValue);
    setAgreeKvkk(newValue);
    setAgreePrivacy(newValue);
    setAgreeCommercial(newValue);
  };

  const renderCheckbox = (
    checked: boolean,
    onToggle: () => void,
    label: string,
    contractKey?: keyof typeof contracts,
    required: boolean = true,
  ) => (
    <View style={styles.checkboxRow}>
      <TouchableOpacity onPress={onToggle} style={styles.checkboxTouchable}>
        <View
          style={[
            styles.checkbox,
            checked
              ? { backgroundColor: '#9865e8', borderColor: '#9865e8' }
              : { borderColor: '#d1d5db' },
          ]}
        >
          {checked && <Icon name="check" size={12} color="white" />}
        </View>
      </TouchableOpacity>
      <View style={styles.checkboxLabelContainer}>
        {contractKey ? (
          <TouchableOpacity onPress={() => openContract(contractKey)}>
            <Text style={styles.checkboxLabelLink}>
              {label}
              {required && <Text style={styles.requiredStar}> *</Text>}
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.checkboxLabel}>
            {label}
            {required && <Text style={styles.requiredStar}> *</Text>}
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-white p-safe">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-6 pt-12 pb-6">
          {/* Back Button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="mb-4"
          >
            <MaterialIcon name="arrow-left" size={24} color={colors.content} />
          </TouchableOpacity>

          {/* Header */}
          <View className="mb-6">
            <Text className="text-3xl font-content-bold text-gray-900 mb-2">
              Hesap Oluştur
            </Text>
            <Text className="text-base text-gray-500">
              Bangoo'ya üye olarak alışverişe başlayın
            </Text>
          </View>

          {/* Error Message */}
          {errors.root && (
            <View className="mb-4 p-3 bg-red-50 rounded-lg">
              <Text className="text-red-600 text-center">
                {errors.root.message}
              </Text>
            </View>
          )}

          {/* First Name Input */}
          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Ad"
                placeholder="Adınızı giriniz"
                value={value}
                onChangeText={onChange}
                autoCapitalize="words"
                error={errors.firstName?.message}
                containerClassName="mb-4"
              />
            )}
          />

          {/* Last Name Input */}
          <Controller
            control={control}
            name="lastName"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Soyad"
                placeholder="Soyadınızı giriniz"
                value={value}
                onChangeText={onChange}
                autoCapitalize="words"
                error={errors.lastName?.message}
                containerClassName="mb-4"
              />
            )}
          />

          {/* Email Input */}
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <Input
                label="E-posta"
                placeholder="E-posta adresinizi giriniz"
                value={value}
                onChangeText={onChange}
                autoCapitalize="none"
                keyboardType="email-address"
                error={errors.email?.message}
                containerClassName="mb-4"
              />
            )}
          />

          {/* Create Password Input */}
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Şifre"
                placeholder="Şifrenizi oluşturunuz"
                value={value}
                onChangeText={onChange}
                secureTextEntry
                error={errors.password?.message}
                containerClassName="mb-4"
              />
            )}
          />

          {/* Confirm Password Input */}
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Şifre Tekrar"
                placeholder="Şifrenizi tekrar giriniz"
                value={value}
                onChangeText={onChange}
                secureTextEntry
                error={errors.confirmPassword?.message}
                containerClassName="mb-4"
              />
            )}
          />

          {/* Contracts Section */}
          <View style={styles.contractsSection}>
            <Text style={styles.contractsTitle}>Sözleşmeler</Text>

            {/* Select All */}
            <TouchableOpacity
              onPress={toggleAllContracts}
              style={styles.selectAllRow}
            >
              <View
                style={[
                  styles.checkbox,
                  allRequiredAgreed && agreeCommercial
                    ? { backgroundColor: '#9865e8', borderColor: '#9865e8' }
                    : { borderColor: '#d1d5db' },
                ]}
              >
                {allRequiredAgreed && agreeCommercial && (
                  <Icon name="check" size={12} color="white" />
                )}
              </View>
              <Text style={styles.selectAllText}>Tümünü Kabul Et</Text>
            </TouchableOpacity>

            <View style={styles.contractsDivider} />

            {renderCheckbox(
              agreeMembership,
              () => setAgreeMembership(!agreeMembership),
              'Üyelik Sözleşmesi\'ni okudum, kabul ediyorum.',
              'membership',
              true,
            )}

            {renderCheckbox(
              agreeKvkk,
              () => setAgreeKvkk(!agreeKvkk),
              'KVKK Aydınlatma Metni\'ni okudum, kabul ediyorum.',
              'kvkk',
              true,
            )}

            {renderCheckbox(
              agreePrivacy,
              () => setAgreePrivacy(!agreePrivacy),
              'Gizlilik Politikası\'nı okudum, kabul ediyorum.',
              'privacy',
              true,
            )}

            {renderCheckbox(
              agreeCommercial,
              () => setAgreeCommercial(!agreeCommercial),
              'Ticari elektronik ileti almak istiyorum.',
              'commercial',
              false,
            )}

            <Text style={styles.requiredNote}>
              * ile işaretli sözleşmeler zorunludur.
            </Text>
          </View>

          {/* Register Button */}
          <Button
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            disabled={!allRequiredAgreed}
            title={loading ? 'Doğrulama kodu gönderiliyor...' : 'Kayıt Ol'}
            className="mb-6"
          />

          {/* Info text */}
          <View style={styles.infoBox}>
            <MaterialIcon name="information-outline" size={18} color="#9865e8" />
            <Text style={styles.infoText}>
              Kayıt olduktan sonra e-posta adresinize 6 haneli doğrulama kodu gönderilecektir.
            </Text>
          </View>

          {/* Divider */}
          <View className="flex-row items-center mb-6 mt-4">
            <View className="flex-1 h-px bg-gray-300" />
            <Text className="px-4 text-gray-500 text-sm">veya</Text>
            <View className="flex-1 h-px bg-gray-300" />
          </View>

          {/* Google Login Button */}
          <TouchableOpacity
            onPress={() => navigation.navigate('SignIn')}
            className="flex-row items-center justify-center py-3 px-4 bg-white border border-gray-300 rounded-lg mb-6"
            style={{ elevation: 1, shadowColor: '#000', shadowOpacity: 0.1 }}
          >
            <MaterialIcon name="google" size={20} color="#4285F4" />
            <Text className="text-base text-gray-700 font-content ml-2">
              Google ile devam et
            </Text>
          </TouchableOpacity>

          {/* Login Link */}
          <View className="flex-row justify-center mb-8">
            <Text className="text-gray-600">Zaten hesabınız var mı? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
              <Text className="text-primary font-content-bold">Giriş Yap</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Contract Modal */}
      <Modal
        visible={showContract}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowContract(false)}
      >
        <View style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {contracts[activeContract].title}
            </Text>
            <TouchableOpacity
              onPress={() => setShowContract(false)}
              style={styles.modalCloseButton}
            >
              <Icon name="close" size={20} color="#374151" />
            </TouchableOpacity>
          </View>

          {/* Modal Content */}
          <ScrollView
            style={styles.modalContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.modalText}>
              {contracts[activeContract].content}
            </Text>
          </ScrollView>

          {/* Accept Button */}
          <View style={styles.modalFooter}>
            <TouchableOpacity
              onPress={() => {
                // Auto-check the agreement when they read and close
                if (activeContract === 'membership') setAgreeMembership(true);
                if (activeContract === 'kvkk') setAgreeKvkk(true);
                if (activeContract === 'privacy') setAgreePrivacy(true);
                if (activeContract === 'commercial') setAgreeCommercial(true);
                setShowContract(false);
              }}
              style={styles.acceptButton}
            >
              <Text style={styles.acceptButtonText}>Okudum, Kabul Ediyorum</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  contractsSection: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  contractsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  selectAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  selectAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 10,
  },
  contractsDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginBottom: 12,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  checkboxTouchable: {
    marginTop: 2,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxLabelContainer: {
    flex: 1,
    marginLeft: 10,
  },
  checkboxLabel: {
    fontSize: 13,
    color: '#4b5563',
    lineHeight: 20,
  },
  checkboxLabelLink: {
    fontSize: 13,
    color: '#9865e8',
    lineHeight: 20,
    textDecorationLine: 'underline',
  },
  requiredStar: {
    color: '#ef4444',
    fontWeight: '700',
  },
  requiredNote: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 4,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f0ff',
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 18,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  modalText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  acceptButton: {
    backgroundColor: '#9865e8',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default Register;
