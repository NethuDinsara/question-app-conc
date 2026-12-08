import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit20Example2 {
    public static void main(String[] args) throws Exception {
        record Label(String text) {}
        Callable<Label> make = () -> new Label("sample");
        Label value = make.call(); // direct method call, not executor submission
        Optional<Label> result = Optional.ofNullable(value);
        System.out.println(result.map(Label::text).orElse("missing"));
    }
}
