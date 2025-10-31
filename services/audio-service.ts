// services/audio-service.ts
import { AUDIO_CONFIG, ERROR_MESSAGES } from '@/constants/config';
import type { AudioPlayer } from 'expo-audio';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

class AudioService {
  private static instance: AudioService;
  private player: AudioPlayer | null = null;
  private isPlaying: boolean = false;
  private isConfigured: boolean = false;

  private constructor() {
    // Don't call async in constructor
  }

  public static getInstance(): AudioService {
    if (!AudioService.instance) {
      AudioService.instance = new AudioService();
    }
    return AudioService.instance;
  }

  /**
   * Cấu hình audio mode (gọi một lần trước khi dùng audio)
   */
  private async configureAudio(): Promise<void> {
    if (this.isConfigured) return;

    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: false,
      });
      this.isConfigured = true;
    } catch (error) {
      console.error('Error configuring audio:', error);
      // Don't throw, just log - app can still work
    }
  }

  /**
   * Phát âm thanh từ URL
   */
  async playAudio(url: string): Promise<void> {
    try {
      // Đảm bảo audio đã được cấu hình
      await this.configureAudio();

      // Dừng audio hiện tại nếu đang phát
      if (this.player) {
        await this.stopAudio();
      }

      // Tạo player mới bằng createAudioPlayer
      this.player = createAudioPlayer(url);

      // Lắng nghe trạng thái
      this.player.addListener('playbackStatusUpdate', (status) => {
        if (status.isLoaded) {
          this.isPlaying = status.playing || false;
          
          if (status.didJustFinish) {
            this.stopAudio();
          }
        }
      });

      // Phát audio
      this.player.play();
      this.isPlaying = true;

      // Set volume và rate sau khi play
      if (AUDIO_CONFIG.defaultVolume !== 1.0) {
        this.player.volume = AUDIO_CONFIG.defaultVolume;
      }
      if (AUDIO_CONFIG.playbackSpeed !== 1.0) {
        this.player.playbackRate = AUDIO_CONFIG.playbackSpeed;
      }
    } catch (error) {
      console.error('Error playing audio:', error);
      throw new Error(ERROR_MESSAGES.AUDIO_ERROR);
    }
  }

  /**
   * Dừng phát âm thanh
   */
  async stopAudio(): Promise<void> {
    try {
      if (this.player) {
        this.player.pause();
        this.player.remove();
        this.player = null;
        this.isPlaying = false;
      }
    } catch (error) {
      console.error('Error stopping audio:', error);
    }
  }

  /**
   * Tạm dừng
   */
  pauseAudio(): void {
    try {
      if (this.player && this.isPlaying) {
        this.player.pause();
        this.isPlaying = false;
      }
    } catch (error) {
      console.error('Error pausing audio:', error);
    }
  }

  /**
   * Tiếp tục phát
   */
  resumeAudio(): void {
    try {
      if (this.player && !this.isPlaying) {
        this.player.play();
        this.isPlaying = true;
      }
    } catch (error) {
      console.error('Error resuming audio:', error);
    }
  }

  /**
   * Đặt tốc độ phát
   */
  setPlaybackSpeed(speed: number): void {
    try {
      if (this.player) {
        this.player.playbackRate = speed;
      }
    } catch (error) {
      console.error('Error setting playback speed:', error);
    }
  }

  /**
   * Đặt âm lượng
   */
  setVolume(volume: number): void {
    try {
      if (this.player) {
        this.player.volume = volume;
      }
    } catch (error) {
      console.error('Error setting volume:', error);
    }
  }

  /**
   * Lấy trạng thái phát
   */
  getPlayingStatus(): boolean {
    return this.isPlaying;
  }

  /**
   * Lấy vị trí hiện tại (milliseconds)
   */
  getCurrentPosition(): number {
    return this.player?.currentTime || 0;
  }

  /**
   * Lấy thời lượng (milliseconds)
   */
  getDuration(): number {
    return this.player?.duration || 0;
  }

  /**
   * Seek tới vị trí cụ thể
   */
  seekTo(positionMs: number): void {
    try {
      if (this.player) {
        this.player.currentTime = positionMs / 1000; // Convert to seconds
      }
    } catch (error) {
      console.error('Error seeking audio:', error);
    }
  }

  /**
   * Dọn dẹp khi unmount
   */
  async cleanup(): Promise<void> {
    await this.stopAudio();
  }
}

// Export singleton instance
export default AudioService.getInstance();