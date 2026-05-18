FROM rust:1.95.0-slim

# Install system dependencies (rimosse le dipendenze grafiche X11/Wayland/Audio)
RUN apt-get update && apt-get install -y --no-install-recommends \
  ca-certificates \
  pkg-config \
  libwebkit2gtk-4.1-dev \
  build-essential \
  curl \
  wget \
  file \
  libssl-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev \
  unzip \
  openjdk-21-jdk \
  && rm -rf /var/lib/apt/lists/*

# Set environment variables for Android SDK
ENV JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
ENV ANDROID_HOME=/opt/android-sdk
ENV ANDROID_SDK_ROOT=/opt/android-sdk
# Aggiunto platform-tools al PATH per avere il comando 'adb' disponibile
ENV PATH=${PATH}:${ANDROID_HOME}/cmdline-tools/latest/bin:${ANDROID_HOME}/platform-tools

# Install Android SDK (Rimosso emulator e system-images, mantenuto solo il necessario per buildare)
RUN mkdir -p ${ANDROID_HOME}/cmdline-tools \
  && wget -q https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -O android_tools.zip \
  && unzip -q android_tools.zip -d ${ANDROID_HOME}/cmdline-tools \
  && rm android_tools.zip \
  && mv ${ANDROID_HOME}/cmdline-tools/cmdline-tools ${ANDROID_HOME}/cmdline-tools/latest \
  && yes | ${ANDROID_HOME}/cmdline-tools/latest/bin/sdkmanager --licenses \
  && ${ANDROID_HOME}/cmdline-tools/latest/bin/sdkmanager "platform-tools" "platforms;android-36" "build-tools;35.0.0" "ndk;27.0.12077973"

# Add Rust Android targets
RUN /usr/local/cargo/bin/rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android