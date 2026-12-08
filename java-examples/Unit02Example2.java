import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit02Example2 {
    public static void main(String[] args) throws Exception {
        record Settings(String colour, int size) {}
        AtomicReference<Settings> settings = new AtomicReference<>(new Settings("blue", 10));
        Thread writer = new Thread(() -> settings.set(new Settings("green", 20)));
        writer.start(); writer.join();
        Settings local = settings.get();
        System.out.println(local.colour() + " " + local.size());
    }
}
