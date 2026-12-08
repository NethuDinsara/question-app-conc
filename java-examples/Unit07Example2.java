import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit07Example2 {
    public static void main(String[] args) throws Exception {
        CountDownLatch event = new CountDownLatch(1);
        Thread observer = new Thread(() -> {
            try { event.await(); System.out.println("Event observed"); }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        observer.start();
        event.countDown();
        observer.join();
    }
}
