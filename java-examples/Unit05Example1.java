import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit05Example1 {
    public static void main(String[] args) throws Exception {
        ReentrantLock lock = new ReentrantLock();
        Condition changed = lock.newCondition();
        // Demonstrate legal notification while owning the lock.
        lock.lock();
        try {
            changed.signalAll();
            System.out.println("Signal sent");
        } finally { lock.unlock(); }
    }
}
