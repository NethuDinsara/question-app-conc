import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit15Example2 {
    public static void main(String[] args) throws Exception {
        Thread platform = Thread.ofPlatform().unstarted(() -> {});
        Thread virtual = Thread.ofVirtual().unstarted(() -> {});
        System.out.println(platform.isVirtual());
        System.out.println(virtual.isVirtual());
        System.out.println(virtual.isDaemon());
        platform.start(); virtual.start();
        platform.join(); virtual.join();
    }
}
