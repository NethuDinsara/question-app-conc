import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit18Example2 {
    public static void main(String[] args) throws Exception {
        ReentrantLock lock = new ReentrantLock();
        lock.lock();
        try {
            Thread other = new Thread(() -> {
                if (lock.tryLock()) {
                    try { System.out.println("Acquired"); }
                    finally { lock.unlock(); }
                } else { System.out.println("Busy"); }
            });
            other.start(); other.join();
        } finally { lock.unlock(); }
    }
}
