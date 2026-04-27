import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Pressable,
  ScrollView,
  Vibration,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONTS, GRADIENTS } from '../utils/theme';
import * as ScreenOrientation from 'expo-screen-orientation';

const CATEGORIES = [
  {
    key: 'gym',
    title: 'Gym Workout',
    query: 'full body gym workout',
    focus: 'Balanced strength session across major muscle groups.',
    steps: [
      'Warm up for 5 to 10 minutes (walk, bike, or dynamic moves).',
      'Do 3 compound lifts: squat, press, and row.',
      'Finish with a short cooldown and light stretching.',
    ],
    tips: [
      'Keep core tight and move with control.',
      'Choose weights you can lift with clean form.',
    ],
    warmup: ['2 minutes brisk walk', '10 bodyweight squats', '10 arm circles'],
    cooldown: ['2 minutes easy walk', 'Quad stretch 30 sec', 'Chest stretch 30 sec'],
    plan: '3 rounds, 8 to 10 reps per lift, 60 to 90 sec rest.',
    video: {
      title: 'Half Rack Resistance Workout',
      url: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Half_rack_resistance_exercise_workout.webm',
      credit: 'FitnessScape, CC BY 3.0 (via Wikimedia Commons)',
    },
  },
  {
    key: 'bodybuilding',
    title: 'Bodybuilding',
    query: 'bodybuilding workout',
    focus: 'Hypertrophy-focused training and muscle isolation.',
    steps: [
      'Pick 2 to 3 exercises per muscle group.',
      'Use moderate weight and control the lowering phase.',
      'Stop 1 to 2 reps before failure to keep form clean.',
    ],
    tips: [
      'Slow tempo = more muscle tension.',
      'Keep rest short to maintain a pump.',
    ],
    warmup: ['5 minutes light cardio', '2 warmup sets per lift'],
    cooldown: ['Lat stretch 30 sec', 'Chest stretch 30 sec'],
    plan: '3 to 4 sets, 8 to 12 reps, 60 to 90 sec rest.',
    video: {
      title: 'Power Rack Training (Bodybuilding)',
      url: 'https://upload.wikimedia.org/wikipedia/commons/5/52/Using_a_Power_Rack_in_bodybuilding%2C_powerlifting%2C_strength_training%2C_resistance_exercise.webm',
      credit: 'FitnessScape, CC BY 3.0 (via Wikimedia Commons)',
    },
  },
  {
    key: 'biceps',
    title: 'Biceps',
    query: 'biceps curl exercise',
    focus: 'Strength and definition for the front of the arm.',
    steps: [
      'Stand tall with elbows close to your ribs.',
      'Curl the weight up without swinging your torso.',
      'Lower slowly for 2 to 3 seconds.',
    ],
    tips: [
      'Keep shoulders relaxed and down.',
      'Avoid using momentum.',
    ],
    warmup: ['10 light curls', '10 band curls'],
    cooldown: ['Biceps stretch 30 sec'],
    plan: '2 to 3 sets, 8 to 12 reps.',
    video: {
      title: 'Bicep Curls',
      url: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Muscle_Strengthening_at_Home_-_Bicep_Curls.webm',
      credit: 'CDC, Public domain (via Wikimedia Commons)',
    },
  },
  {
    key: 'triceps',
    title: 'Triceps',
    query: 'triceps extension exercise',
    focus: 'Push strength and arm balance.',
    steps: [
      'Keep elbows tucked and upper arms still.',
      'Extend fully, then pause for one second.',
      'Lower under control without flaring elbows.',
    ],
    tips: [
      "Don't let elbows drift forward.",
      'Stop if you feel elbow pain.',
    ],
    warmup: ['10 light pushdowns', '10 close-grip pushups (easy)'],
    cooldown: ['Overhead triceps stretch 30 sec'],
    plan: '2 to 3 sets, 8 to 12 reps.',
    video: {
      title: 'Arm Extension (Triceps)',
      url: 'https://upload.wikimedia.org/wikipedia/commons/8/85/Muscle_Strengthening_at_the_Gym_-_Arm_Extension.webm',
      credit: 'CDC, Public domain (via Wikimedia Commons)',
    },
  },
  {
    key: 'chest',
    title: 'Chest',
    query: 'chest press workout',
    focus: 'Upper body pushing power and posture.',
    steps: [
      'Set shoulders down and back before pressing.',
      'Lower to mid chest with control.',
      'Press up and lock out softly without shrugging.',
    ],
    tips: [
      'Keep wrists stacked over elbows.',
      "Don't bounce off the chest.",
    ],
    warmup: ['10 incline pushups', '10 light presses'],
    cooldown: ['Doorway chest stretch 30 sec'],
    plan: '3 sets, 8 to 12 reps.',
    video: {
      title: 'Bench Press',
      url: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Bench_press_-_exercise_demonstration_video.webm',
      credit: 'FitnessScape, CC BY 3.0 (via Wikimedia Commons)',
    },
  },
  {
    key: 'shoulders',
    title: 'Shoulders',
    query: 'shoulder press exercise',
    focus: 'Stability and overhead strength.',
    steps: [
      'Brace your core and keep ribs down.',
      'Press overhead in a straight path.',
      'Lower to chin level with control.',
    ],
    tips: [
      'Keep glutes and core tight.',
      'Avoid arching your lower back.',
    ],
    warmup: ['10 light presses', '10 band pull-aparts'],
    cooldown: ['Shoulder stretch 30 sec'],
    plan: '3 sets, 8 to 10 reps.',
    video: {
      title: 'Shoulder Press',
      url: 'https://upload.wikimedia.org/wikipedia/commons/6/69/Shoulder_press_-_exercise_demonstration_video.webm',
      credit: 'FitnessScape, CC BY 3.0 (via Wikimedia Commons)',
    },
  },
  {
    key: 'back',
    title: 'Back',
    query: 'back workout exercise',
    focus: 'Pulling strength and spine support.',
    steps: [
      'Hinge at the hips with a flat back.',
      'Pull elbows toward your hips.',
      'Squeeze shoulder blades, then lower slowly.',
    ],
    tips: [
      'Keep spine neutral.',
      'Pull with elbows, not hands.',
    ],
    warmup: ['10 band rows', '10 hip hinges'],
    cooldown: ['Lat stretch 30 sec'],
    plan: '3 sets, 8 to 12 reps.',
    video: {
      title: 'Bent-Over Row',
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/Bent-over_row_-_exercise_demonstration_video.webm',
      credit: 'FitnessScape, CC BY 3.0 (via Wikimedia Commons)',
    },
  },
  {
    key: 'legs',
    title: 'Legs',
    query: 'leg workout squat exercise',
    focus: 'Lower body power and balance.',
    steps: [
      'Stand with feet shoulder width apart.',
      'Sit back and down, knees tracking over toes.',
      'Drive through mid foot to stand tall.',
    ],
    tips: [
      'Keep heels on the floor.',
      "Don't let knees collapse inward.",
    ],
    warmup: ['10 bodyweight squats', '10 glute bridges'],
    cooldown: ['Hamstring stretch 30 sec', 'Calf stretch 30 sec'],
    plan: '3 sets, 8 to 12 reps.',
    video: {
      title: 'Squat',
      url: 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Squat_-_exercise_demonstration_video.webm',
      credit: 'FitnessScape, CC BY 3.0 (via Wikimedia Commons)',
    },
  },
];

const PLANS = [
  {
    key: 'strength',
    title: 'Strength',
    focus: 'Build full-body strength in 3 sessions per week.',
    days: [
      'Day 1: Squat, Push, Row (3x8)',
      'Day 2: Deadlift, Press, Pull (3x6)',
      'Day 3: Lunge, Incline, Row (3x10)',
    ],
  },
  {
    key: 'fatloss',
    title: 'Fat Loss',
    focus: 'Short workouts with higher intensity and lower rest.',
    days: [
      'Day 1: Full-body circuit (4 rounds)',
      'Day 2: Upper + core (3x12)',
      'Day 3: Lower + conditioning (3x10)',
    ],
  },
  {
    key: 'muscle',
    title: 'Muscle Gain',
    focus: 'Hypertrophy focus with moderate reps and volume.',
    days: [
      'Day 1: Push (4x10)',
      'Day 2: Pull (4x10)',
      'Day 3: Legs (4x12)',
    ],
  },
];

const API_KEY = (globalThis.process?.env?.EXPO_PUBLIC_GIPHY_API_KEY || '').trim();

const buildUrl = (query) => {
  const params = new URLSearchParams({
    api_key: API_KEY,
    q: query,
    limit: '1',
    rating: 'g',
    lang: 'en',
  });
  return `https://api.giphy.com/v1/gifs/search?${params.toString()}`;
};

const ExerciseScreen = () => {
  const [gifMap, setGifMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [guideOpen, setGuideOpen] = useState(false);
  const [activeGuide, setActiveGuide] = useState(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const [planOpen, setPlanOpen] = useState(false);
  const [activePlan, setActivePlan] = useState(null);
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const insets = useSafeAreaInsets();

  const loadGifs = useCallback(async () => {
    if (!API_KEY) {
      setError('Missing GIPHY API key. Add EXPO_PUBLIC_GIPHY_API_KEY to frontend/.env.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const results = await Promise.all(
        CATEGORIES.map(async (cat) => {
          const res = await fetch(buildUrl(cat.query));
          const data = await res.json();
          const item = data?.data?.[0];
          const preview =
            item?.images?.fixed_width_small_still?.url ||
            item?.images?.fixed_width_still?.url;
          const animated =
            item?.images?.preview_gif?.url ||
            item?.images?.fixed_width_small?.url ||
            item?.images?.fixed_width?.url;
          return [
            cat.key,
            {
              id: item?.id,
              preview,
              animated,
            },
          ];
        })
      );

      const next = {};
      results.forEach(([key, gif]) => {
        next[key] = gif;
      });
      setGifMap(next);
    } catch (err) {
      setError('Could not load exercise gifs. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGifs();
  }, [loadGifs]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setTimerRunning(false);
          Vibration.vibrate(500);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (videoOpen) {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.LANDSCAPE
      ).catch(() => null);
    } else {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT_UP
      ).catch(() => null);
    }
    return () => {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT_UP
      ).catch(() => null);
    };
  }, [videoOpen]);

  const openGuide = useCallback((cat) => {
    setActiveGuide(cat);
    setGuideOpen(true);
  }, []);

  const closeGuide = useCallback(() => {
    setGuideOpen(false);
    setActiveGuide(null);
  }, []);

  const openVideo = useCallback((video) => {
    if (!video?.url) return;
    setActiveVideo(video);
    setVideoOpen(true);
  }, []);

  const closeVideo = useCallback(() => {
    setVideoOpen(false);
    setActiveVideo(null);
  }, []);

  const openPlan = useCallback((plan) => {
    setActivePlan(plan);
    setPlanOpen(true);
  }, []);

  const closePlan = useCallback(() => {
    setPlanOpen(false);
    setActivePlan(null);
  }, []);

  const openTimer = useCallback((seconds = 60) => {
    setTimerSeconds(seconds);
    setTimerOpen(true);
    setTimerRunning(true);
  }, []);

  const closeTimer = useCallback(() => {
    setTimerRunning(false);
    setTimerOpen(false);
  }, []);

  const formatTimer = useCallback((seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }, []);

  const buildVideoHtml = useCallback(
    (url) => `<!doctype html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      html, body { margin: 0; padding: 0; background: #0b1220; height: 100%; }
      .wrap { display: flex; align-items: center; justify-content: center; height: 100%; }
      video { width: 100%; height: 100%; background: #0b1220; }
    </style>
  </head>
  <body>
    <div class="wrap">
      <video controls playsinline src="${url}"></video>
    </div>
  </body>
</html>`,
    []
  );

  const header = useMemo(
    () => (
      <View>
        <LinearGradient
          colors={GRADIENTS.primary}
          style={[styles.header, { paddingTop: SIZES.xxl + insets.top }]}
        >
          <Text style={styles.title}>Exercise Library</Text>
          <Text style={styles.subtitle}>
            Practical, goal-based movements for a stronger body
          </Text>
        </LinearGradient>

        <View style={styles.body}>
          <View style={styles.planCard}>
            <Text style={styles.infoTitle}>Plans by Goal</Text>
            <Text style={styles.infoText}>
              Pick a weekly plan to match your goal. Tap to see the schedule.
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.planRow}
            >
              {PLANS.map((plan) => (
                <TouchableOpacity
                  key={plan.key}
                  style={styles.planChip}
                  onPress={() => openPlan(plan)}
                >
                  <Text style={styles.planChipTitle}>{plan.title}</Text>
                  <Text style={styles.planChipText} numberOfLines={2}>
                    {plan.focus}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>How to use</Text>
            <Text style={styles.infoText}>
              Pick one category per day. Focus on form and control. Start light
              and increase gradually.
            </Text>
          </View>

          {error ? (
            <View style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {loading && (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={COLORS.primary} />
              <Text style={styles.loadingText}>Loading exercise previews...</Text>
            </View>
          )}
        </View>
      </View>
    ),
    [error, loading, insets.top, openPlan]
  );

  const renderItem = useCallback(
    ({ item: cat }) => {
      const gif = gifMap[cat.key];
      return (
        <View style={styles.card}>
          <View style={styles.cardTop}>
            <View style={styles.cardText}>
              <Text style={styles.sectionTitle}>{cat.title}</Text>
              <Text style={styles.sectionSubtitle}>{cat.focus}</Text>
              <View style={styles.planRow}>
                <Text style={styles.planLabel}>Plan</Text>
                <Text style={styles.planText}>{cat.plan}</Text>
              </View>
            </View>
            <View style={styles.previewWrap}>
              {gif?.preview ? (
                <Image
                  source={{ uri: gif.preview, cache: 'force-cache' }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.previewPlaceholder}>
                  <Text style={styles.placeholderText}>Preview</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.cardActions}>
            <TouchableOpacity
              style={styles.guideButton}
              onPress={() => openGuide({ ...cat, gif })}
            >
              <Text style={styles.guideButtonText}>View guide</Text>
            </TouchableOpacity>
            <View style={styles.miniTag}>
              <Text style={styles.miniTagText}>Beginner friendly</Text>
            </View>
          </View>
        </View>
      );
    },
    [gifMap, openGuide]
  );

  const keyExtractor = useCallback((item) => item.key, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={CATEGORIES}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        contentContainerStyle={styles.content}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        updateCellsBatchingPeriod={60}
        windowSize={5}
        removeClippedSubviews
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={loadGifs} />
        }
      />

      <Modal
        visible={guideOpen}
        transparent
        animationType="fade"
        onRequestClose={closeGuide}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={closeGuide} />
          <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeaderRow}>
                <View style={styles.modalHeaderText}>
                  <Text style={styles.modalTitle}>{activeGuide?.title}</Text>
                  <Text style={styles.modalSubtitle}>{activeGuide?.focus}</Text>
                </View>
                <TouchableOpacity style={styles.modalHeaderClose} onPress={closeGuide}>
                  <Text style={styles.modalHeaderCloseText}>Close</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.modalScroll}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalScrollContent}
              >
                <View style={styles.modalPlan}>
                  <Text style={styles.modalPlanLabel}>Plan</Text>
                  <Text style={styles.modalPlanText}>{activeGuide?.plan}</Text>
                </View>
                {activeGuide?.gif?.animated ? (
                  <Image
                    source={{ uri: activeGuide.gif.animated, cache: 'force-cache' }}
                    style={styles.modalGif}
                    resizeMode="cover"
                  />
                ) : null}
                <Text style={styles.modalSectionTitle}>Steps</Text>
                {activeGuide?.steps?.map((step, index) => (
                  <View key={`modal-step-${index}`} style={styles.modalStepRow}>
                    <View style={styles.modalStepDot}>
                      <Text style={styles.modalStepIndex}>{index + 1}</Text>
                    </View>
                    <Text style={styles.modalStepText}>{step}</Text>
                  </View>
                ))}
                {activeGuide?.tips?.length ? (
                  <>
                    <Text style={styles.modalSectionTitle}>Form tips</Text>
                    {activeGuide.tips.map((tip, index) => (
                      <Text key={`tip-${index}`} style={styles.modalTipText}>
                        - {tip}
                      </Text>
                    ))}
                  </>
                ) : null}
                {activeGuide?.warmup?.length ? (
                  <>
                    <Text style={styles.modalSectionTitle}>Warm-up</Text>
                    {activeGuide.warmup.map((step, index) => (
                      <Text key={`warm-${index}`} style={styles.modalTipText}>
                        - {step}
                      </Text>
                    ))}
                  </>
                ) : null}
                {activeGuide?.cooldown?.length ? (
                  <>
                    <Text style={styles.modalSectionTitle}>Cool-down</Text>
                    {activeGuide.cooldown.map((step, index) => (
                      <Text key={`cool-${index}`} style={styles.modalTipText}>
                        - {step}
                      </Text>
                    ))}
                  </>
                ) : null}
                <View style={styles.modalActionRow}>
                  {activeGuide?.video?.url ? (
                    <TouchableOpacity
                      style={styles.videoButton}
                      onPress={() => openVideo(activeGuide.video)}
                    >
                      <Text style={styles.videoButtonText}>Watch video</Text>
                    </TouchableOpacity>
                  ) : null}
                  <TouchableOpacity
                    style={styles.timerButton}
                    onPress={() => openTimer(60)}
                  >
                    <Text style={styles.videoButtonText}>Start rest timer</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </SafeAreaView>
        </View>
      </Modal>

      <Modal
        visible={videoOpen}
        animationType="fade"
        presentationStyle="fullScreen"
        onRequestClose={closeVideo}
        statusBarTranslucent
      >
        <View style={styles.videoFullScreen}>
          <View style={[styles.videoTopBar, { paddingTop: insets.top + SIZES.sm }]}>
            <Text style={styles.videoTitle} numberOfLines={1}>
              {activeVideo?.title}
            </Text>
            <TouchableOpacity style={styles.videoClose} onPress={closeVideo}>
              <Text style={styles.videoCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.videoFullFrame}>
              {activeVideo?.url ? (
                <WebView
                  originWhitelist={['*']}
                  source={{ html: buildVideoHtml(activeVideo.url) }}
                  style={styles.videoWebFull}
                  allowsFullscreenVideo
                  mediaPlaybackRequiresUserAction={false}
                />
              ) : null}
          </View>
          {activeVideo?.credit ? (
            <Text style={styles.videoCreditFull}>{activeVideo.credit}</Text>
          ) : null}
        </View>
      </Modal>

      <Modal
        visible={planOpen}
        transparent
        animationType="fade"
        onRequestClose={closePlan}
      >
        <Pressable style={styles.modalOverlay} onPress={closePlan}>
          <Pressable style={styles.modalCard}>
            <Text style={styles.modalTitle}>{activePlan?.title}</Text>
            <Text style={styles.modalSubtitle}>{activePlan?.focus}</Text>
            <Text style={styles.modalSectionTitle}>Weekly schedule</Text>
            {activePlan?.days?.map((day, index) => (
              <Text key={`plan-${index}`} style={styles.modalTipText}>
                - {day}
              </Text>
            ))}
            <TouchableOpacity style={styles.modalClose} onPress={closePlan}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={timerOpen}
        transparent
        animationType="fade"
        onRequestClose={closeTimer}
      >
        <Pressable style={styles.modalOverlay} onPress={closeTimer}>
          <Pressable style={styles.timerCard}>
            <Text style={styles.modalTitle}>Rest Timer</Text>
            <Text style={styles.timerValue}>{formatTimer(timerSeconds)}</Text>
            <View style={styles.timerRow}>
              {[30, 60, 90, 120].map((sec) => (
                <TouchableOpacity
                  key={sec}
                  style={styles.timerChip}
                  onPress={() => {
                    setTimerSeconds(sec);
                    setTimerRunning(true);
                  }}
                >
                  <Text style={styles.timerChipText}>{sec}s</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.timerControl}
              onPress={() => setTimerRunning((prev) => !prev)}
            >
              <Text style={styles.modalCloseText}>
                {timerRunning ? 'Pause' : 'Start'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalClose} onPress={closeTimer}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: SIZES.xl },
  header: {
    paddingTop: SIZES.xxl,
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.lg,
    borderBottomLeftRadius: SIZES.radiusLg,
    borderBottomRightRadius: SIZES.radiusLg,
    marginBottom: SIZES.lg,
  },
  body: { paddingHorizontal: SIZES.lg },
  title: { ...FONTS.h1, color: '#fff' },
  subtitle: { ...FONTS.body, color: '#E6ECFF', marginTop: SIZES.xs },

  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SIZES.lg,
  },
  planCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SIZES.lg,
  },
  infoTitle: { ...FONTS.h3, color: COLORS.text },
  infoText: { ...FONTS.body, color: COLORS.textLight, marginTop: SIZES.xs },
  planRow: { marginTop: SIZES.sm, gap: SIZES.sm },
  planChip: {
    width: 180,
    padding: SIZES.sm,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.inputBg,
    marginRight: SIZES.sm,
  },
  planChipTitle: { ...FONTS.caption, color: COLORS.text, fontFamily: 'Sora_600SemiBold' },
  planChipText: { ...FONTS.caption, color: COLORS.textLight, marginTop: 4 },

  errorCard: {
    backgroundColor: '#FFF4F4',
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.lg,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  errorText: { ...FONTS.small, color: COLORS.danger },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.lg,
  },
  loadingText: { ...FONTS.small, color: COLORS.textLight },

  card: {
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SIZES.md,
  },
  cardText: { flex: 1 },
  sectionTitle: { ...FONTS.h3, color: COLORS.text },
  sectionSubtitle: { ...FONTS.caption, color: COLORS.textLight, marginTop: 2 },
  planRow: {
    marginTop: SIZES.sm,
    paddingTop: SIZES.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  planLabel: { ...FONTS.caption, color: COLORS.textLight },
  planText: { ...FONTS.body, color: COLORS.text, marginTop: 2 },
  previewWrap: { width: 110 },
  previewImage: {
    width: 110,
    height: 80,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.inputBg,
  },
  previewPlaceholder: {
    width: 120,
    height: 90,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { ...FONTS.caption, color: COLORS.textLight },
  cardActions: {
    marginTop: SIZES.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  guideButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  guideButtonText: { ...FONTS.caption, color: '#fff' },
  miniTag: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: '#ECFDF3',
  },
  miniTagText: { ...FONTS.caption, color: COLORS.success },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.lg,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalSafe: {
    width: '100%',
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    maxHeight: '88%',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: SIZES.sm,
  },
  modalHeaderText: { flex: 1, paddingRight: SIZES.sm },
  modalHeaderClose: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: COLORS.inputBg,
  },
  modalHeaderCloseText: { ...FONTS.caption, color: COLORS.text },
  modalScroll: { maxHeight: '100%' },
  modalScrollContent: { paddingBottom: SIZES.lg },
  modalTitle: { ...FONTS.h2, color: COLORS.text },
  modalSubtitle: { ...FONTS.body, color: COLORS.textLight, marginTop: 4 },
  modalPlan: {
    marginTop: SIZES.md,
    padding: SIZES.sm,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.inputBg,
  },
  modalPlanLabel: { ...FONTS.caption, color: COLORS.textLight },
  modalPlanText: { ...FONTS.body, color: COLORS.text, marginTop: 2 },
  modalGif: {
    width: '100%',
    height: 180,
    borderRadius: SIZES.radius,
    marginTop: SIZES.md,
    backgroundColor: COLORS.inputBg,
  },
  modalSectionTitle: { ...FONTS.h3, color: COLORS.text, marginTop: SIZES.md },
  modalTipText: { ...FONTS.caption, color: COLORS.textLight, marginTop: 6 },
  modalStepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SIZES.sm,
    marginTop: SIZES.sm,
  },
  modalStepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  modalStepIndex: { ...FONTS.caption, color: '#fff' },
  modalStepText: { ...FONTS.body, color: COLORS.textLight, flex: 1, lineHeight: 22 },
  modalClose: {
    marginTop: SIZES.lg,
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  modalCloseText: { ...FONTS.caption, color: '#fff' },
  modalActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.sm,
    marginTop: SIZES.md,
  },
  videoButton: {
    marginTop: SIZES.md,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: COLORS.secondary,
  },
  videoButtonText: { ...FONTS.caption, color: '#fff' },
  timerButton: {
    marginTop: SIZES.sm,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  videoFullScreen: {
    flex: 1,
    backgroundColor: '#0b1220',
  },
  videoTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.sm,
    backgroundColor: '#0b1220',
  },
  videoTitle: { ...FONTS.h3, color: '#fff', flex: 1, marginRight: SIZES.sm },
  videoClose: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  videoCloseText: { ...FONTS.caption, color: '#fff' },
  videoFullFrame: {
    flex: 1,
    backgroundColor: '#0b1220',
  },
  videoWebFull: {
    flex: 1,
    backgroundColor: '#0b1220',
  },
  videoCreditFull: {
    ...FONTS.caption,
    color: '#CBD5F5',
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.md,
    paddingTop: SIZES.sm,
    backgroundColor: '#0b1220',
  },
  timerCard: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  timerValue: { ...FONTS.h1, color: COLORS.text, textAlign: 'center' },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SIZES.md,
  },
  timerChip: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
  },
  timerChipText: { ...FONTS.caption, color: COLORS.text },
  timerControl: {
    marginTop: SIZES.md,
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  attribution: {
    ...FONTS.caption,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: SIZES.md,
  },
});

export default ExerciseScreen;
